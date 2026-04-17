from flask import Flask, request, jsonify, send_file, send_from_directory
from flask_cors import CORS
import requests
from requests.exceptions import RequestException, Timeout, ConnectionError as RequestsConnectionError
import json as pyjson
import math
import os
from datetime import datetime, timedelta
import io
import base64
from reportlab.lib.pagesizes import letter, A4
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Table, TableStyle
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.lib.enums import TA_CENTER, TA_LEFT
import numpy as np
import logging

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

app = Flask(__name__)
CORS(app)

VANILLA_FRONTEND_DIR = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'vanilla-frontend')

# ============================================
# VALIDATION CONSTANTS
# ============================================
MIN_AREA = 50        # Minimum area in sq yards
MAX_AREA = 50000     # Maximum area in sq yards
MIN_FLOORS = 1       # Minimum floors
MAX_FLOORS = 20      # Maximum floors (G+19)
MIN_TIMELINE = 7     # Minimum timeline in days
MAX_TIMELINE = 1825  # Maximum timeline (5 years)

OLLAMA_BASE_URL = 'http://localhost:11434'
OLLAMA_MODEL = 'mistral:latest'
OLLAMA_CONNECT_TIMEOUT = 5   # seconds to establish connection
OLLAMA_READ_TIMEOUT = 60     # seconds to wait for response


# ============================================
# INPUT VALIDATION HELPERS
# ============================================
def validate_positive_number(value, field_name, min_val=None, max_val=None, default=None):
    """
    Safely validate and convert a value to a positive number.
    Returns (value, error_message). If error, value is None.
    """
    if value is None:
        if default is not None:
            return default, None
        return None, f"{field_name} is required"
    
    try:
        num = float(value)
    except (TypeError, ValueError):
        return None, f"{field_name} must be a valid number"
    
    if math.isnan(num) or math.isinf(num):
        return None, f"{field_name} must be a finite number"
    
    if num <= 0:
        return None, f"{field_name} must be a positive number"
    
    if min_val is not None and num < min_val:
        return None, f"{field_name} must be at least {min_val}"
    
    if max_val is not None and num > max_val:
        return None, f"{field_name} must be at most {max_val}"
    
    return num, None


def validate_integer(value, field_name, min_val=None, max_val=None, default=None):
    """
    Safely validate and convert a value to a positive integer.
    """
    num, error = validate_positive_number(value, field_name, min_val, max_val, default)
    if error:
        return None, error
    return int(num), None


def safe_get_nested(data, *keys, default=None):
    """
    Safely get nested dictionary value.
    """
    current = data
    for key in keys:
        if isinstance(current, dict):
            current = current.get(key, default)
        else:
            return default
    return current if current is not None else default


def merge_with_defaults(provided, defaults):
    """
    Merge user-provided values with defaults, ensuring all required keys exist.
    """
    if not isinstance(provided, dict):
        return defaults.copy()
    
    merged = defaults.copy()
    for key in defaults:
        if key in provided:
            try:
                val = float(provided[key])
                if val > 0 and not math.isnan(val) and not math.isinf(val):
                    merged[key] = val
            except (TypeError, ValueError):
                pass  # Keep default
    return merged

# Default wage rates (per day)
DEFAULT_WAGES = {
    'mason': 800,
    'helper': 600,
    'steel_worker': 900,
    'carpenter': 850,
    'supervisor': 1200
}

# Default material costs (per unit)
DEFAULT_MATERIAL_COSTS = {
    'steel_per_kg': 65,
    'cement_per_bag': 350,
    'sand_per_cubic_ft': 50,
    'aggregate_per_cubic_ft': 45,
    'water_per_liter': 0.5
}

def calculate_workers(area, floors):
    """
    Calculate worker requirements based on area and number of floors
    Area in sq yards, floors = number of floors including ground floor
    """
    # Base calculations
    masons = max(1, math.ceil(area / 100))
    helpers = masons * 2
    steel_workers = max(1, math.ceil(area / 500))
    carpenters = max(1, math.ceil(area / 300))
    supervisors = max(1, math.ceil((masons + helpers + steel_workers + carpenters) / 10))
    
    # Adjust for floors
    floor_multiplier = 1 + (floors - 1) * 0.3
    masons = math.ceil(masons * floor_multiplier)
    helpers = math.ceil(helpers * floor_multiplier)
    steel_workers = math.ceil(steel_workers * floor_multiplier)
    carpenters = math.ceil(carpenters * floor_multiplier)
    
    total_workers = masons + helpers + steel_workers + carpenters + supervisors
    
    return {
        'masons': masons,
        'helpers': helpers,
        'steel_workers': steel_workers,
        'carpenters': carpenters,
        'supervisors': supervisors,
        'total_workers': total_workers
    }

def calculate_timeline(area, floors, worker_count=None):
    """
    Calculate project timeline based on area, floors, and available workers
    Returns timeline in days, weeks, and months
    """
    # Base timeline calculation
    base_days = (area / 1000) * 50  # 50 days per 1000 sq yards for G+0
    
    # Add days for additional floors
    floor_days = (floors - 1) * 20
    
    # Complexity factor for taller buildings
    if floors >= 4:
        complexity_factor = 1.2
    else:
        complexity_factor = 1.0
    
    total_days = math.ceil((base_days + floor_days) * complexity_factor)
    
    # Adjust for worker count if provided
    if worker_count:
        # Standard workforce for this area would be area/50 workers
        standard_workers = max(5, math.ceil(area / 50))
        worker_ratio = standard_workers / worker_count
        total_days = math.ceil(total_days * worker_ratio)
    
    weeks = math.ceil(total_days / 7)
    months = math.ceil(total_days / 30)
    
    return {
        'days': total_days,
        'weeks': weeks,
        'months': months
    }

def calculate_materials(area, floors):
    """
    Calculate material requirements based on area and floors
    Area in sq yards
    """
    # Convert to sq ft for calculations
    area_sq_ft = area * 9
    
    # Standard material ratios
    steel_kg = area_sq_ft * 4.5  # 4.5 kg per sq ft
    cement_bags = area_sq_ft * 0.4  # 0.4 bags per sq ft
    sand_cubic_ft = (area_sq_ft / 100) * 2.5  # 2.5 cubic ft per 100 sq ft
    aggregate_cubic_ft = (area_sq_ft / 100) * 3.5  # 3.5 cubic ft per 100 sq ft
    water_liters = area * 200  # 200 liters per sq yard
    
    # Adjust for multiple floors
    floor_multiplier = 1 + (floors - 1) * 0.8
    
    materials = {
        'steel': {
            'quantity': math.ceil(steel_kg * floor_multiplier),
            'unit': 'kg'
        },
        'cement': {
            'quantity': math.ceil(cement_bags * floor_multiplier),
            'unit': 'bags (50kg each)'
        },
        'sand': {
            'quantity': math.ceil(sand_cubic_ft * floor_multiplier),
            'unit': 'cubic ft'
        },
        'aggregate': {
            'quantity': math.ceil(aggregate_cubic_ft * floor_multiplier),
            'unit': 'cubic ft'
        },
        'water': {
            'quantity': math.ceil(water_liters * floor_multiplier),
            'unit': 'liters'
        }
    }
    
    return materials

def calculate_costs(area, floors, workers, timeline, wage_rates=None, material_costs=None):
    """
    Calculate detailed cost breakdown
    """
    if not wage_rates:
        wage_rates = DEFAULT_WAGES
    if not material_costs:
        material_costs = DEFAULT_MATERIAL_COSTS
    
    # Labor costs
    labor_cost = (
        workers['masons'] * timeline['days'] * wage_rates['mason'] +
        workers['helpers'] * timeline['days'] * wage_rates['helper'] +
        workers['steel_workers'] * timeline['days'] * wage_rates['steel_worker'] +
        workers['carpenters'] * timeline['days'] * wage_rates['carpenter'] +
        workers['supervisors'] * timeline['days'] * wage_rates['supervisor']
    )
    
    # Material costs 
    materials = calculate_materials(area, floors)
    material_cost = (
        materials['steel']['quantity'] * material_costs['steel_per_kg'] +
        materials['cement']['quantity'] * material_costs['cement_per_bag'] +
        materials['sand']['quantity'] * material_costs['sand_per_cubic_ft'] +
        materials['aggregate']['quantity'] * material_costs['aggregate_per_cubic_ft'] +
        materials['water']['quantity'] * material_costs['water_per_liter']
    )
    
    # Overhead and contingency
    direct_cost = labor_cost + material_cost
    overhead = direct_cost * 0.15  # 15% overhead
    contingency = direct_cost * 0.05  # 5% contingency
    
    total_cost = direct_cost + overhead + contingency
    cost_per_sq_yard = total_cost / area
    
    return {
        'labor_cost': labor_cost,
        'material_cost': material_cost,
        'overhead': overhead,
        'contingency': contingency,
        'total_cost': total_cost,
        'cost_per_sq_yard': cost_per_sq_yard,
        'cost_breakdown': {
            'labor_percentage': (labor_cost / total_cost) * 100,
            'material_percentage': (material_cost / total_cost) * 100,
            'overhead_percentage': (overhead / total_cost) * 100,
            'contingency_percentage': (contingency / total_cost) * 100
        }
    }

def generate_blueprint(area, floors):
    """
    Generate floor plan data for blueprint visualization - different layout for each floor
    """
    # Convert area to sq ft for per-floor calculation
    area_sq_ft = area * 9
    floor_area = area_sq_ft / floors
    
    # Determine building size category
    if floor_area < 600:
        size_category = 'small'
    elif floor_area < 1200:
        size_category = 'medium'
    else:
        size_category = 'large'
    
    # Define floor-specific layouts based on size and floor number
    # Ground floor (floor 0) - living spaces, kitchen, dining
    # Upper floors - more bedrooms
    # Top floor - terrace access
    
    floor_layouts = {
        'small': {
            'ground': {
                'grid_width': 36,
                'grid_height': 24,
                'rooms': [
                    {'type': 'living_room', 'x': 0, 'y': 0, 'width': 15, 'height': 12, 'label': 'Living Room'},
                    {'type': 'kitchen', 'x': 15, 'y': 0, 'width': 12, 'height': 12, 'label': 'Kitchen'},
                    {'type': 'dining', 'x': 27, 'y': 0, 'width': 9, 'height': 12, 'label': 'Dining'},
                    {'type': 'bathroom', 'x': 0, 'y': 12, 'width': 8, 'height': 8, 'label': 'Bathroom'},
                    {'type': 'staircase', 'x': 28, 'y': 12, 'width': 8, 'height': 8, 'label': 'Stairs'}
                ]
            },
            'upper': {
                'grid_width': 36,
                'grid_height': 24,
                'rooms': [
                    {'type': 'bedroom', 'x': 0, 'y': 0, 'width': 14, 'height': 12, 'label': 'Master Bedroom'},
                    {'type': 'bedroom', 'x': 14, 'y': 0, 'width': 13, 'height': 12, 'label': 'Bedroom 2'},
                    {'type': 'bathroom', 'x': 27, 'y': 0, 'width': 9, 'height': 10, 'label': 'Bathroom'},
                    {'type': 'balcony', 'x': 0, 'y': 12, 'width': 12, 'height': 6, 'label': 'Balcony'},
                    {'type': 'staircase', 'x': 28, 'y': 12, 'width': 8, 'height': 8, 'label': 'Stairs'}
                ]
            },
            'top': {
                'grid_width': 36,
                'grid_height': 24,
                'rooms': [
                    {'type': 'bedroom', 'x': 0, 'y': 0, 'width': 14, 'height': 12, 'label': 'Bedroom'},
                    {'type': 'study', 'x': 14, 'y': 0, 'width': 13, 'height': 12, 'label': 'Study Room'},
                    {'type': 'bathroom', 'x': 27, 'y': 0, 'width': 9, 'height': 10, 'label': 'Bathroom'},
                    {'type': 'terrace', 'x': 0, 'y': 12, 'width': 20, 'height': 10, 'label': 'Terrace'},
                    {'type': 'staircase', 'x': 28, 'y': 12, 'width': 8, 'height': 8, 'label': 'Stairs'}
                ]
            }
        },
        'medium': {
            'ground': {
                'grid_width': 48,
                'grid_height': 36,
                'rooms': [
                    {'type': 'living_room', 'x': 0, 'y': 0, 'width': 18, 'height': 15, 'label': 'Living Room'},
                    {'type': 'dining', 'x': 18, 'y': 0, 'width': 12, 'height': 12, 'label': 'Dining'},
                    {'type': 'kitchen', 'x': 30, 'y': 0, 'width': 12, 'height': 12, 'label': 'Kitchen'},
                    {'type': 'utility', 'x': 42, 'y': 0, 'width': 6, 'height': 12, 'label': 'Utility'},
                    {'type': 'bedroom', 'x': 0, 'y': 15, 'width': 14, 'height': 12, 'label': 'Guest Room'},
                    {'type': 'bathroom', 'x': 14, 'y': 15, 'width': 8, 'height': 8, 'label': 'Bathroom'},
                    {'type': 'pooja', 'x': 22, 'y': 15, 'width': 8, 'height': 8, 'label': 'Pooja Room'},
                    {'type': 'staircase', 'x': 38, 'y': 15, 'width': 10, 'height': 10, 'label': 'Stairs'}
                ]
            },
            'upper': {
                'grid_width': 48,
                'grid_height': 36,
                'rooms': [
                    {'type': 'bedroom', 'x': 0, 'y': 0, 'width': 16, 'height': 14, 'label': 'Master Bedroom'},
                    {'type': 'bathroom', 'x': 0, 'y': 14, 'width': 10, 'height': 8, 'label': 'Master Bath'},
                    {'type': 'bedroom', 'x': 16, 'y': 0, 'width': 14, 'height': 12, 'label': 'Bedroom 2'},
                    {'type': 'bedroom', 'x': 30, 'y': 0, 'width': 12, 'height': 12, 'label': 'Bedroom 3'},
                    {'type': 'bathroom', 'x': 16, 'y': 12, 'width': 8, 'height': 8, 'label': 'Bathroom 2'},
                    {'type': 'balcony', 'x': 42, 'y': 0, 'width': 6, 'height': 14, 'label': 'Balcony'},
                    {'type': 'staircase', 'x': 38, 'y': 15, 'width': 10, 'height': 10, 'label': 'Stairs'}
                ]
            },
            'top': {
                'grid_width': 48,
                'grid_height': 36,
                'rooms': [
                    {'type': 'bedroom', 'x': 0, 'y': 0, 'width': 16, 'height': 14, 'label': 'Bedroom'},
                    {'type': 'study', 'x': 16, 'y': 0, 'width': 14, 'height': 12, 'label': 'Study/Office'},
                    {'type': 'bathroom', 'x': 0, 'y': 14, 'width': 10, 'height': 8, 'label': 'Bathroom'},
                    {'type': 'gym', 'x': 30, 'y': 0, 'width': 12, 'height': 12, 'label': 'Gym/Exercise'},
                    {'type': 'terrace', 'x': 16, 'y': 12, 'width': 26, 'height': 14, 'label': 'Terrace'},
                    {'type': 'staircase', 'x': 38, 'y': 26, 'width': 10, 'height': 10, 'label': 'Stairs'}
                ]
            }
        },
        'large': {
            'ground': {
                'grid_width': 60,
                'grid_height': 45,
                'rooms': [
                    {'type': 'living_room', 'x': 0, 'y': 0, 'width': 20, 'height': 15, 'label': 'Living Room'},
                    {'type': 'dining', 'x': 20, 'y': 0, 'width': 15, 'height': 12, 'label': 'Dining'},
                    {'type': 'kitchen', 'x': 35, 'y': 0, 'width': 14, 'height': 12, 'label': 'Kitchen'},
                    {'type': 'utility', 'x': 49, 'y': 0, 'width': 11, 'height': 12, 'label': 'Utility'},
                    {'type': 'bedroom', 'x': 0, 'y': 15, 'width': 14, 'height': 12, 'label': 'Guest Suite'},
                    {'type': 'bathroom', 'x': 0, 'y': 27, 'width': 9, 'height': 8, 'label': 'Guest Bath'},
                    {'type': 'pooja', 'x': 14, 'y': 15, 'width': 10, 'height': 10, 'label': 'Pooja Room'},
                    {'type': 'living_room', 'x': 24, 'y': 15, 'width': 16, 'height': 12, 'label': 'Family Room'},
                    {'type': 'staircase', 'x': 49, 'y': 15, 'width': 11, 'height': 12, 'label': 'Stairs'}
                ]
            },
            'upper': {
                'grid_width': 60,
                'grid_height': 45,
                'rooms': [
                    {'type': 'bedroom', 'x': 0, 'y': 0, 'width': 18, 'height': 15, 'label': 'Master Bedroom'},
                    {'type': 'bathroom', 'x': 0, 'y': 15, 'width': 12, 'height': 10, 'label': 'Master Bath'},
                    {'type': 'closet', 'x': 12, 'y': 15, 'width': 8, 'height': 10, 'label': 'Walk-in Closet'},
                    {'type': 'bedroom', 'x': 18, 'y': 0, 'width': 14, 'height': 13, 'label': 'Bedroom 2'},
                    {'type': 'bedroom', 'x': 32, 'y': 0, 'width': 14, 'height': 13, 'label': 'Bedroom 3'},
                    {'type': 'bedroom', 'x': 46, 'y': 0, 'width': 14, 'height': 13, 'label': 'Bedroom 4'},
                    {'type': 'bathroom', 'x': 20, 'y': 15, 'width': 10, 'height': 8, 'label': 'Bathroom 2'},
                    {'type': 'bathroom', 'x': 30, 'y': 15, 'width': 10, 'height': 8, 'label': 'Bathroom 3'},
                    {'type': 'balcony', 'x': 46, 'y': 13, 'width': 14, 'height': 10, 'label': 'Balcony'},
                    {'type': 'staircase', 'x': 49, 'y': 30, 'width': 11, 'height': 12, 'label': 'Stairs'}
                ]
            },
            'top': {
                'grid_width': 60,
                'grid_height': 45,
                'rooms': [
                    {'type': 'bedroom', 'x': 0, 'y': 0, 'width': 16, 'height': 14, 'label': 'Bedroom'},
                    {'type': 'study', 'x': 16, 'y': 0, 'width': 14, 'height': 12, 'label': 'Study/Library'},
                    {'type': 'gym', 'x': 30, 'y': 0, 'width': 14, 'height': 12, 'label': 'Home Gym'},
                    {'type': 'bathroom', 'x': 0, 'y': 14, 'width': 10, 'height': 8, 'label': 'Bathroom'},
                    {'type': 'entertainment', 'x': 44, 'y': 0, 'width': 16, 'height': 15, 'label': 'Entertainment'},
                    {'type': 'terrace', 'x': 10, 'y': 14, 'width': 34, 'height': 18, 'label': 'Terrace'},
                    {'type': 'staircase', 'x': 49, 'y': 30, 'width': 11, 'height': 12, 'label': 'Stairs'}
                ]
            }
        }
    }
    
    # Generate blueprints for each floor
    all_floors = []
    for floor_num in range(floors):
        # Determine which layout to use
        if floors == 1:
            # Single floor - use ground layout
            layout_type = 'ground'
            floor_name = 'Ground Floor'
        elif floor_num == 0:
            # First floor (ground)
            layout_type = 'ground'
            floor_name = 'Ground Floor'
        elif floor_num == floors - 1:
            # Top floor
            layout_type = 'top'
            floor_name = f'Floor {floor_num + 1} (Top)'
        else:
            # Middle floors
            layout_type = 'upper'
            floor_name = f'Floor {floor_num + 1}'
        
        selected_layout = floor_layouts[size_category][layout_type]
        
        # Calculate scaling
        scale_factor = math.sqrt(floor_area / (selected_layout['grid_width'] * selected_layout['grid_height']))
        
        actual_length = selected_layout['grid_width'] * scale_factor
        actual_width = selected_layout['grid_height'] * scale_factor
        
        # Scale rooms proportionally
        scaled_rooms = []
        for room in selected_layout['rooms']:
            scaled_rooms.append({
                'type': room['type'],
                'x': room['x'] * scale_factor,
                'y': room['y'] * scale_factor,
                'width': room['width'] * scale_factor,
                'height': room['height'] * scale_factor,
                'label': room['label'],
                'original_width': room['width'],
                'original_height': room['height']
            })
        
        # Count room types for layout summary
        room_counts = {}
        for room in selected_layout['rooms']:
            room_type = room['type']
            if room_type in room_counts:
                room_counts[room_type] += 1
            else:
                room_counts[room_type] = 1
        
        all_floors.append({
            'floor_number': floor_num,
            'floor_name': floor_name,
            'layout_type': layout_type,
            'building_dimensions': {
                'length': round(actual_length, 1),
                'width': round(actual_width, 1),
                'total_area': round(floor_area, 0),
                'grid_width': selected_layout['grid_width'],
                'grid_height': selected_layout['grid_height']
            },
            'layout': room_counts,
            'rooms': scaled_rooms
        })
    
    return {
        'floors': all_floors,
        'total_floors': floors,
        'size_category': size_category,
        'total_area': round(area_sq_ft, 0),
        'area_per_floor': round(floor_area, 0)
    }

def generate_schedule(timeline, area, floors):
    """
    Generate week-by-week construction schedule
    """
    total_weeks = timeline['weeks']
    schedule = []
    
    # Phase 1: Site Preparation (5% of timeline)
    site_prep_weeks = max(1, math.ceil(total_weeks * 0.05))
    for week in range(1, site_prep_weeks + 1):
        schedule.append({
            'week': week,
            'phase': 'Site Preparation',
            'activities': [
                'Site clearing and excavation',
                'Surveying and marking',
                'Temporary facilities setup',
                'Safety measures installation'
            ],
            'progress': (week / site_prep_weeks) * 100
        })
    
    # Phase 2: Foundation (15% of timeline)
    foundation_weeks = max(2, math.ceil(total_weeks * 0.15))
    for week in range(site_prep_weeks + 1, site_prep_weeks + foundation_weeks + 1):
        schedule.append({
            'week': week,
            'phase': 'Foundation Work',
            'activities': [
                'Foundation excavation',
                'Reinforcement laying',
                'Concrete pouring',
                'Foundation curing'
            ],
            'progress': ((week - site_prep_weeks) / foundation_weeks) * 100
        })
    
    # Phase 3: Structural Work (40% of timeline)
    structure_start = site_prep_weeks + foundation_weeks
    structure_weeks = max(4, math.ceil(total_weeks * 0.4))
    
    for floor in range(floors):
        floor_weeks = math.ceil(structure_weeks / floors)
        for week in range(structure_start + floor * floor_weeks, 
                         structure_start + (floor + 1) * floor_weeks + 1):
            if week <= total_weeks:
                floor_num = floor + 1
                schedule.append({
                    'week': week,
                    'phase': f'Structural Work - Floor {floor_num}',
                    'activities': [
                        f'Column and beam reinforcement - Floor {floor_num}',
                        f'Slab shuttering - Floor {floor_num}',
                        f'Concrete pouring - Floor {floor_num}',
                        f'Curing and finishing - Floor {floor_num}'
                    ],
                    'progress': ((week - structure_start - floor * floor_weeks) / floor_weeks) * 100
                })
    
    # Phase 4: Finishing Work (30% of timeline)
    finishing_start = structure_start + structure_weeks
    finishing_weeks = max(3, math.ceil(total_weeks * 0.3))
    
    finishing_phases = [
        ('Plumbing and Electrical', ['Pipe laying', 'Electrical conduit', 'Fixtures installation']),
        ('Wall Finishing', ['Brick work', 'Plastering', 'Putty finishing']),
        ('Flooring', ['Tile laying', 'Marble work', 'Polishing']),
        ('Painting', ['Primer coating', 'Paint application', 'Final touches'])
    ]
    
    phase_duration = math.ceil(finishing_weeks / len(finishing_phases))
    for i, (phase_name, activities) in enumerate(finishing_phases):
        for week in range(finishing_start + i * phase_duration, 
                         finishing_start + (i + 1) * phase_duration + 1):
            if week <= total_weeks:
                schedule.append({
                    'week': week,
                    'phase': phase_name,
                    'activities': activities,
                    'progress': ((week - finishing_start - i * phase_duration) / phase_duration) * 100
                })
    
    # Phase 5: Handover (10% of timeline)
    handover_start = finishing_start + finishing_weeks
    handover_weeks = max(1, total_weeks - handover_start + 1)
    
    for week in range(handover_start, total_weeks + 1):
        schedule.append({
            'week': week,
            'phase': 'Final Handover',
            'activities': [
                'Site cleaning',
                'Final inspection',
                'Documentation',
                'Project handover'
            ],
            'progress': ((week - handover_start + 1) / handover_weeks) * 100
        })
    
    return schedule

def call_ollama(prompt, timeout=OLLAMA_READ_TIMEOUT, temperature=0.8):
    """
    Safe wrapper for Ollama API calls with proper error handling.
    Returns (response_text, error_message). If error, response_text is None.
    
    Args:
        prompt: The prompt to send to the model
        timeout: Read timeout in seconds
        temperature: Controls randomness (0.0=deterministic, 1.0=creative). Default 0.8 for variety.
    """
    import random
    import time
    
    # Generate a unique seed based on current time + random to ensure different outputs
    unique_seed = int(time.time() * 1000) + random.randint(1, 100000)
    
    try:
        response = requests.post(
            f'{OLLAMA_BASE_URL}/api/generate',
            json={
                'model': OLLAMA_MODEL,
                'prompt': prompt,
                'stream': False,
                'options': {
                    'temperature': temperature,
                    'top_k': 40,         # Consider top 40 tokens
                    'top_p': 0.9,        # Nucleus sampling
                    'seed': unique_seed, # Random seed for different outputs each time
                    'num_predict': 1024  # Limit response length for faster responses
                }
            },
            timeout=(OLLAMA_CONNECT_TIMEOUT, timeout)
        )
        
        if response.status_code == 200:
            result = response.json()
            if 'response' in result:
                return result['response'], None
            else:
                logger.warning("Ollama response missing 'response' key")
                return None, "Invalid AI response format"
        else:
            logger.warning(f"Ollama returned status {response.status_code}")
            return None, f"AI service returned status {response.status_code}"
            
    except Timeout:
        logger.warning("Ollama request timed out")
        return None, "AI service timed out - using fallback analysis"
    except RequestsConnectionError:
        logger.warning("Cannot connect to Ollama")
        return None, "AI service unavailable - using fallback analysis"
    except RequestException as e:
        logger.error(f"Ollama request failed: {e}")
        return None, "AI service error - using fallback analysis"
    except pyjson.JSONDecodeError:
        logger.error("Ollama returned invalid JSON")
        return None, "AI response parse error - using fallback analysis"
    except Exception as e:
        logger.error(f"Unexpected error calling Ollama: {e}")
        return None, "AI service error - using fallback analysis"


def get_ai_analysis(project_data):
    """
    Use Granite 3.3 2B via Ollama for intelligent project analysis.
    Always returns a string (either AI response or fallback text).
    """
    # Safe access to project data with defaults
    area = project_data.get('area', 0)
    floors = project_data.get('floors', 1)
    timeline = project_data.get('timeline', 0)
    workers = project_data.get('workers', 0)
    cost = project_data.get('cost', 0)
    
    # Avoid division by zero
    cost_per_sqyd = cost / area if area > 0 else 0
    weeks = timeline // 7 if timeline > 0 else 0
    
    prompt = f"""
    You are an expert construction project analyst. Analyze this construction project and provide detailed recommendations.
    
    Project Details:
    - Built-up Area: {area} sq yards ({area * 9} sq ft)
    - Number of Floors: {floors} (G+{max(0, floors-1)})
    - Timeline: {timeline} days ({weeks} weeks)
    - Total Workers: {workers}
    - Estimated Cost: ₹{cost:,.2f}
    - Cost per sq yard: ₹{cost_per_sqyd:,.2f}
    
    Provide a comprehensive analysis with:
    
    1. KEY CONSIDERATIONS: Critical factors for project success
    2. RISK FACTORS: Potential risks that could impact the project (weather, labor, materials, regulatory)
    3. OPTIMIZATION SUGGESTIONS: Ways to reduce cost or time without compromising quality
    4. MATERIAL QUALITY: Recommendations for material grades and sourcing
    5. TIMELINE FEASIBILITY: Assessment of whether the timeline is realistic
    6. EXECUTION STRATEGY: Step-by-step optimal approach
    
    Be specific and actionable. Consider Indian construction standards and practices.
    """
    
    response_text, error = call_ollama(prompt, timeout=60)
    
    if response_text:
        return response_text
    
    # Return fallback analysis instead of error dict
    logger.info(f"Using fallback analysis: {error}")
    return get_fallback_analysis(project_data)

def assess_risks(area, floors, timeline, workers, costs):
    """
    AI-powered risk assessment for construction projects
    """
    risks = []
    risk_score = 0
    
    # Timeline risk assessment
    standard_timeline = (area / 1000) * 50 + (floors - 1) * 20
    if floors >= 4:
        standard_timeline *= 1.2
    
    timeline_ratio = timeline / standard_timeline if standard_timeline > 0 else 1
    
    if timeline_ratio < 0.7:
        risks.append({
            'category': 'Timeline',
            'severity': 'HIGH',
            'risk': 'Aggressive timeline - High risk of delays and quality issues',
            'impact': 'May require 30-50% more workforce, increased overtime costs',
            'mitigation': 'Consider extending timeline or adding parallel work crews',
            'probability': 85
        })
        risk_score += 30
    elif timeline_ratio < 0.85:
        risks.append({
            'category': 'Timeline',
            'severity': 'MEDIUM',
            'risk': 'Tight timeline - Moderate schedule pressure',
            'impact': 'May need 15-25% additional resources',
            'mitigation': 'Implement strict milestone tracking and buffer days',
            'probability': 60
        })
        risk_score += 15
    
    # Workforce risk
    standard_workers = max(5, math.ceil(area / 50))
    worker_ratio = workers / standard_workers if standard_workers > 0 else 1
    
    if worker_ratio < 0.6:
        risks.append({
            'category': 'Labor',
            'severity': 'HIGH',
            'risk': 'Understaffed project - Insufficient workforce',
            'impact': 'Project delays, worker fatigue, quality degradation',
            'mitigation': 'Hire additional workers or extend timeline',
            'probability': 80
        })
        risk_score += 25
    elif worker_ratio > 1.5:
        risks.append({
            'category': 'Labor',
            'severity': 'MEDIUM',
            'risk': 'Overstaffed project - Coordination challenges',
            'impact': 'Increased costs, potential site congestion',
            'mitigation': 'Optimize work scheduling, consider phased deployment',
            'probability': 50
        })
        risk_score += 10
    
    # Cost risk
    cost_per_sqyd = costs['total_cost'] / area
    if cost_per_sqyd < 8000:
        risks.append({
            'category': 'Budget',
            'severity': 'HIGH',
            'risk': 'Budget too low for quality construction',
            'impact': 'Material quality compromise, incomplete finishes',
            'mitigation': 'Review scope or increase budget by 20-30%',
            'probability': 75
        })
        risk_score += 25
    elif cost_per_sqyd > 25000:
        risks.append({
            'category': 'Budget',
            'severity': 'LOW',
            'risk': 'High budget allocation - Potential over-specification',
            'impact': 'May have premium materials beyond requirement',
            'mitigation': 'Review specifications for cost optimization',
            'probability': 30
        })
        risk_score += 5
    
    # Building complexity risk
    if floors >= 4:
        risks.append({
            'category': 'Structural',
            'severity': 'MEDIUM',
            'risk': 'Multi-story complexity requires specialized expertise',
            'impact': 'Need structural engineer oversight, special equipment',
            'mitigation': 'Engage certified structural consultant, use tower cranes',
            'probability': 45
        })
        risk_score += 15
    
    # Weather and seasonal risks
    risks.append({
        'category': 'Environmental',
        'severity': 'MEDIUM',
        'risk': 'Weather-related delays (monsoon/extreme heat)',
        'impact': 'Potential 15-30 day delays during adverse weather',
        'mitigation': 'Plan critical concrete works outside monsoon, provide shade structures',
        'probability': 55
    })
    risk_score += 10
    
    # Material availability risk
    if area > 1500:
        risks.append({
            'category': 'Supply Chain',
            'severity': 'MEDIUM',
            'risk': 'Large material quantities may face supply delays',
            'impact': 'Work stoppages due to material shortage',
            'mitigation': 'Place advance orders, maintain 2-week buffer stock',
            'probability': 40
        })
        risk_score += 10
    
    # Regulatory risk
    risks.append({
        'category': 'Regulatory',
        'severity': 'LOW',
        'risk': 'Permit and inspection delays',
        'impact': 'Work stoppages during approval processes',
        'mitigation': 'Early permit applications, maintain compliance documentation',
        'probability': 35
    })
    risk_score += 5
    
    # Calculate overall risk level
    if risk_score >= 60:
        overall_risk = 'HIGH'
        risk_color = '#e74c3c'
    elif risk_score >= 30:
        overall_risk = 'MEDIUM'
        risk_color = '#f39c12'
    else:
        overall_risk = 'LOW'
        risk_color = '#27ae60'
    
    return {
        'risks': risks,
        'risk_score': min(100, risk_score),
        'overall_risk': overall_risk,
        'risk_color': risk_color,
        'total_risks': len(risks),
        'high_risks': len([r for r in risks if r['severity'] == 'HIGH']),
        'medium_risks': len([r for r in risks if r['severity'] == 'MEDIUM']),
        'low_risks': len([r for r in risks if r['severity'] == 'LOW'])
    }

def simulate_scenario(base_data, scenario_type, adjustment):
    """
    Simulate what-if scenarios for construction planning
    """
    area = base_data['area']
    floors = base_data['floors']
    timeline = base_data.get('timeline', None)
    wage_rates = base_data.get('wages', DEFAULT_WAGES)
    material_costs = base_data.get('costs', DEFAULT_MATERIAL_COSTS)
    
    # Create modified parameters based on scenario
    modified_area = area
    modified_floors = floors
    modified_timeline = timeline
    modified_wages = wage_rates.copy()
    modified_costs = material_costs.copy()
    
    scenario_description = ""
    
    if scenario_type == 'timeline_reduction':
        # Reduce timeline by adjustment percentage
        reduction = adjustment / 100
        if timeline:
            modified_timeline = int(timeline * (1 - reduction))
        scenario_description = f"Timeline reduced by {adjustment}%"
        
    elif scenario_type == 'timeline_extension':
        # Extend timeline by adjustment percentage
        extension = adjustment / 100
        if timeline:
            modified_timeline = int(timeline * (1 + extension))
        scenario_description = f"Timeline extended by {adjustment}%"
        
    elif scenario_type == 'workforce_increase':
        # More workers means potential timeline reduction
        scenario_description = f"Workforce increased by {adjustment}%"
        
    elif scenario_type == 'workforce_decrease':
        scenario_description = f"Workforce decreased by {adjustment}%"
        
    elif scenario_type == 'material_cost_increase':
        for key in modified_costs:
            modified_costs[key] = modified_costs[key] * (1 + adjustment/100)
        scenario_description = f"Material costs increased by {adjustment}%"
        
    elif scenario_type == 'material_cost_decrease':
        for key in modified_costs:
            modified_costs[key] = modified_costs[key] * (1 - adjustment/100)
        scenario_description = f"Material costs decreased by {adjustment}%"
        
    elif scenario_type == 'wage_increase':
        for key in modified_wages:
            modified_wages[key] = modified_wages[key] * (1 + adjustment/100)
        scenario_description = f"Labor wages increased by {adjustment}%"
        
    elif scenario_type == 'add_floor':
        modified_floors = floors + adjustment
        scenario_description = f"Added {adjustment} floor(s)"
        
    elif scenario_type == 'area_change':
        modified_area = area * (1 + adjustment/100)
        scenario_description = f"Area changed by {adjustment}%"
    
    # Recalculate everything with modified parameters
    workers = calculate_workers(modified_area, modified_floors)
    
    # Adjust workers for workforce scenarios
    if scenario_type == 'workforce_increase':
        for key in workers:
            if key != 'total_workers':
                workers[key] = math.ceil(workers[key] * (1 + adjustment/100))
        workers['total_workers'] = sum([v for k, v in workers.items() if k != 'total_workers'])
    elif scenario_type == 'workforce_decrease':
        for key in workers:
            if key != 'total_workers':
                workers[key] = max(1, math.ceil(workers[key] * (1 - adjustment/100)))
        workers['total_workers'] = sum([v for k, v in workers.items() if k != 'total_workers'])
    
    new_timeline = calculate_timeline(modified_area, modified_floors, workers['total_workers'])
    
    if modified_timeline:
        new_timeline = {
            'days': modified_timeline,
            'weeks': math.ceil(modified_timeline / 7),
            'months': math.ceil(modified_timeline / 30)
        }
    
    materials = calculate_materials(modified_area, modified_floors)
    new_costs = calculate_costs(modified_area, modified_floors, workers, new_timeline, modified_wages, modified_costs)
    
    return {
        'scenario_type': scenario_type,
        'scenario_description': scenario_description,
        'adjustment': adjustment,
        'original': {
            'area': area,
            'floors': floors,
            'workers': base_data.get('original_workers', workers['total_workers']),
            'timeline': base_data.get('original_timeline', new_timeline['days']),
            'cost': base_data.get('original_cost', new_costs['total_cost'])
        },
        'simulated': {
            'area': modified_area,
            'floors': modified_floors,
            'workers': workers,
            'timeline': new_timeline,
            'costs': new_costs,
            'materials': materials
        },
        'comparison': {
            'cost_change': new_costs['total_cost'] - base_data.get('original_cost', new_costs['total_cost']),
            'cost_change_percent': ((new_costs['total_cost'] - base_data.get('original_cost', new_costs['total_cost'])) / base_data.get('original_cost', new_costs['total_cost'])) * 100 if base_data.get('original_cost') else 0,
            'timeline_change': new_timeline['days'] - base_data.get('original_timeline', new_timeline['days']),
            'worker_change': workers['total_workers'] - base_data.get('original_workers', workers['total_workers'])
        }
    }

def get_optimal_strategy(project_data):
    """
    AI-powered optimal execution strategy recommendations.
    Always returns a valid strategy (AI or fallback).
    """
    # Safe access to project data with defaults
    area = project_data.get('area', 0)
    floors = project_data.get('floors', 1)
    timeline = project_data.get('timeline', 0)
    cost = project_data.get('cost', 0)
    workers = project_data.get('workers', 0)
    
    prompt = f"""
    You are a senior construction project manager. Create an optimal execution strategy for this project:
    
    Project Specifications:
    - Built-up Area: {area} sq yards
    - Floors: G+{max(0, floors-1)} ({floors} total)
    - Timeline: {timeline} days
    - Budget: ₹{cost:,.0f}
    - Workforce: {workers} workers
    
    Provide a detailed execution strategy including:
    
    1. PRE-CONSTRUCTION PHASE (Week 1-2):
       - Permits and approvals needed
       - Site preparation activities
       - Material procurement strategy
    
    2. FOUNDATION PHASE:
       - Excavation approach
       - Reinforcement strategy
       - Concrete grade recommendations
    
    3. STRUCTURAL PHASE:
       - Floor-by-floor execution plan
       - Critical path activities
       - Quality checkpoints
    
    4. FINISHING PHASE:
       - MEP (Mechanical, Electrical, Plumbing) sequence
       - Interior finishing order
       - Quality standards
    
    5. RESOURCE OPTIMIZATION:
       - Peak workforce deployment periods
       - Equipment scheduling
       - Material delivery schedule
    
    6. COST CONTROL MEASURES:
       - Budget monitoring approach
       - Contingency utilization rules
       - Value engineering opportunities
    
    7. TIMELINE OPTIMIZATION:
       - Parallel activities possible
       - Critical milestones
       - Buffer management
    
    Be specific with durations, quantities, and actionable recommendations.
    Consider Indian construction practices, IS codes, and local regulations.
    """
    
    response_text, error = call_ollama(prompt, timeout=90)
    
    if response_text:
        return {
            'strategy': response_text,
            'generated': True
        }
    
    logger.info(f"Using fallback strategy: {error}")
    return get_fallback_strategy(project_data)

def get_fallback_strategy(project_data):
    """
    Fallback strategy when AI is unavailable
    """
    area = project_data['area']
    floors = project_data['floors']
    timeline = project_data['timeline']
    
    strategy = {
        'phases': [
            {
                'name': 'Pre-Construction',
                'duration': f"{max(7, int(timeline * 0.05))} days",
                'activities': [
                    'Obtain building permits and approvals',
                    'Site survey and soil testing',
                    'Finalize architectural and structural drawings',
                    'Arrange construction financing',
                    'Mobilize initial workforce and equipment'
                ]
            },
            {
                'name': 'Foundation',
                'duration': f"{max(14, int(timeline * 0.15))} days",
                'activities': [
                    'Excavation as per structural drawings',
                    'PCC (Plain Cement Concrete) bed laying',
                    'Reinforcement for footings and plinth beam',
                    f'RCC foundation - M25 grade concrete recommended',
                    'Damp proof course (DPC) application',
                    'Backfilling and compaction'
                ]
            },
            {
                'name': 'Structural Work',
                'duration': f"{max(30, int(timeline * 0.40))} days",
                'activities': [
                    f'Column and beam construction for {floors} floors',
                    'Slab shuttering and reinforcement',
                    'Concrete pouring with proper curing (min 7 days)',
                    'Brick/block work for walls',
                    'Lintel and chajja construction',
                    'Staircase construction'
                ]
            },
            {
                'name': 'MEP & Finishing',
                'duration': f"{max(21, int(timeline * 0.30))} days",
                'activities': [
                    'Electrical conduit and wiring',
                    'Plumbing rough-in and fixtures',
                    'Internal and external plastering',
                    'Waterproofing for wet areas',
                    'Flooring - tiles/marble/vitrified',
                    'Painting - primer and finish coats',
                    'Door and window installation'
                ]
            },
            {
                'name': 'Final & Handover',
                'duration': f"{max(7, int(timeline * 0.10))} days",
                'activities': [
                    'Final electrical and plumbing connections',
                    'Sanitary and CP fitting installation',
                    'Final inspection and snag list',
                    'Cleaning and site clearance',
                    'Documentation and handover'
                ]
            }
        ],
        'recommendations': [
            f'Deploy peak workforce of {int(project_data["workers"] * 1.2)} during structural phase',
            'Maintain 2-week material buffer stock at all times',
            'Conduct weekly progress reviews with photographic documentation',
            'Use ready-mix concrete for consistent quality',
            'Implement daily safety briefings and PPE compliance checks'
        ],
        'critical_milestones': [
            {'milestone': 'Foundation Complete', 'target_day': int(timeline * 0.20)},
            {'milestone': 'Structure Complete', 'target_day': int(timeline * 0.60)},
            {'milestone': 'MEP Rough-in Complete', 'target_day': int(timeline * 0.75)},
            {'milestone': 'Finishing Complete', 'target_day': int(timeline * 0.95)},
            {'milestone': 'Handover', 'target_day': timeline}
        ],
        'generated': False
    }
    
    return strategy

def get_ai_predictions(project_data):
    """
    AI-powered predictions for cost, time, and manpower with confidence levels.
    Always returns valid predictions (AI-enhanced or fallback).
    """
    # Safe access to project data
    area = project_data.get('area', 100)
    floors = project_data.get('floors', 1)
    
    # Base predictions using algorithms
    base_workers = calculate_workers(area, floors)
    base_timeline = calculate_timeline(area, floors, base_workers['total_workers'])
    base_costs = project_data.get('costs', {})
    
    total_cost = base_costs.get('total_cost', 0)
    
    # Calculate prediction ranges
    predictions = {
        'cost': {
            'predicted': total_cost,
            'optimistic': int(total_cost * 0.9),
            'pessimistic': int(total_cost * 1.25),
            'confidence': 78,
            'factors': [
                'Material price volatility (±10%)',
                'Labor availability in region',
                'Seasonal construction demand',
                'Specification changes during construction'
            ]
        },
        'timeline': {
            'predicted': base_timeline['days'],
            'optimistic': int(base_timeline['days'] * 0.85),
            'pessimistic': int(base_timeline['days'] * 1.3),
            'confidence': 72,
            'factors': [
                'Weather conditions',
                'Material delivery delays',
                'Permit approval timelines',
                'Workforce consistency'
            ]
        },
        'manpower': {
            'predicted': base_workers['total_workers'],
            'peak': int(base_workers['total_workers'] * 1.3),
            'minimum': max(1, int(base_workers['total_workers'] * 0.7)),
            'confidence': 85,
            'breakdown': base_workers,
            'factors': [
                'Local labor market conditions',
                'Skill availability',
                'Parallel work streams',
                'Overtime requirements'
            ]
        }
    }
    
    # Try to get AI-enhanced predictions using safe wrapper
    prompt = f"""
    As a construction estimation expert, provide refined predictions for:
    
    Project: {area} sq yards, {floors} floors
    Base estimates: Cost ₹{total_cost:,.0f}, Timeline {base_timeline['days']} days, Workers {base_workers['total_workers']}
    
    Analyze and provide:
    1. Are these estimates reasonable? (Yes/No with brief reason)
    2. What's the biggest cost risk factor?
    3. What's the most likely cause of delay?
    4. Optimal team size recommendation?
    5. One key tip to stay on budget?
    
    Keep each answer to 1-2 sentences.
    """
    
    response_text, error = call_ollama(prompt, timeout=30)
    
    if response_text:
        predictions['ai_insights'] = response_text
        predictions['ai_enhanced'] = True
    else:
        predictions['ai_insights'] = f"Estimates for {area} sq yards, {floors} floors are within normal parameters. Monitor material costs closely."
        predictions['ai_enhanced'] = False
    
    return predictions

@app.route('/')
def index():
    return send_from_directory(VANILLA_FRONTEND_DIR, 'index.html')


@app.route('/css/<path:filename>')
def serve_frontend_css(filename):
    return send_from_directory(os.path.join(VANILLA_FRONTEND_DIR, 'css'), filename)


@app.route('/js/<path:filename>')
def serve_frontend_js(filename):
    return send_from_directory(os.path.join(VANILLA_FRONTEND_DIR, 'js'), filename)

@app.route('/calculate', methods=['POST'])
def calculate():
    try:
        data = request.get_json()
        
        # Validate that we received JSON data
        if not data:
            return jsonify({'error': 'Request body must be valid JSON'}), 400
        
        # Validate area
        area, error = validate_positive_number(
            data.get('area'), 'area', 
            min_val=MIN_AREA, max_val=MAX_AREA
        )
        if error:
            return jsonify({'error': error}), 400
        
        # Validate floors
        floors, error = validate_integer(
            data.get('floors'), 'floors',
            min_val=MIN_FLOORS, max_val=MAX_FLOORS
        )
        if error:
            return jsonify({'error': error}), 400
        
        # Validate optional timeline
        timeline_days = None
        if data.get('timeline'):
            timeline_days, error = validate_integer(
                data.get('timeline'), 'timeline',
                min_val=MIN_TIMELINE, max_val=MAX_TIMELINE
            )
            if error:
                logger.warning(f"Invalid timeline provided, using calculated: {error}")
                timeline_days = None
        
        # Merge wage rates and material costs with defaults (safe)
        wage_rates = merge_with_defaults(data.get('wages', {}), DEFAULT_WAGES)
        material_costs = merge_with_defaults(data.get('costs', {}), DEFAULT_MATERIAL_COSTS)
        
        # Calculate all components INSTANTLY (no AI calls)
        workers = calculate_workers(area, floors)
        
        if timeline_days:
            timeline = {
                'days': int(timeline_days),
                'weeks': math.ceil(timeline_days / 7),
                'months': math.ceil(timeline_days / 30)
            }
        else:
            timeline = calculate_timeline(area, floors, workers['total_workers'])
        
        materials = calculate_materials(area, floors)
        costs = calculate_costs(area, floors, workers, timeline, wage_rates, material_costs)
        blueprint = generate_blueprint(area, floors)
        schedule = generate_schedule(timeline, area, floors)
        
        # Use INSTANT rule-based analysis (no Ollama calls)
        project_data = {
            'area': area,
            'floors': floors,
            'timeline': timeline['days'],
            'workers': workers['total_workers'],
            'cost': costs['total_cost'],
            'costs': costs
        }
        
        # Get instant rule-based results (no AI wait time)
        ai_analysis = get_instant_analysis(project_data)
        risk_assessment = assess_risks(area, floors, timeline['days'], workers['total_workers'], costs)
        predictions = get_instant_predictions(project_data, costs, timeline, workers)
        optimal_strategy = get_fallback_strategy(project_data)
        
        # Compile results with consistent structure
        results = {
            'project_info': {
                'area': area,
                'floors': floors,
                'timeline': timeline['days'],
                'total_cost': round(costs['total_cost'], 2),
                'cost_per_sqft': round(costs['cost_per_sq_yard'] / 9, 2)
            },
            'workers': {
                'mason': {'count': workers['masons'], 'days': timeline['days'], 'cost': workers['masons'] * timeline['days'] * wage_rates['mason']},
                'helper': {'count': workers['helpers'], 'days': timeline['days'], 'cost': workers['helpers'] * timeline['days'] * wage_rates['helper']},
                'steel_worker': {'count': workers['steel_workers'], 'days': timeline['days'], 'cost': workers['steel_workers'] * timeline['days'] * wage_rates['steel_worker']},
                'carpenter': {'count': workers['carpenters'], 'days': timeline['days'], 'cost': workers['carpenters'] * timeline['days'] * wage_rates['carpenter']},
                'supervisor': {'count': workers['supervisors'], 'days': timeline['days'], 'cost': workers['supervisors'] * timeline['days'] * wage_rates['supervisor']}
            },
            'costs': {
                'total_labor': round(costs['labor_cost'], 2),
                'total_material': round(costs['material_cost'], 2),
                'overhead': round(costs['overhead'], 2),
                'contingency': round(costs['contingency'], 2),
                'total': round(costs['total_cost'], 2),
                'labor_breakdown': {
                    'mason': workers['masons'] * timeline['days'] * wage_rates['mason'],
                    'helper': workers['helpers'] * timeline['days'] * wage_rates['helper'],
                    'steel_worker': workers['steel_workers'] * timeline['days'] * wage_rates['steel_worker'],
                    'carpenter': workers['carpenters'] * timeline['days'] * wage_rates['carpenter'],
                    'supervisor': workers['supervisors'] * timeline['days'] * wage_rates['supervisor']
                },
                'material_breakdown': {
                    'steel': materials['steel']['quantity'] * material_costs['steel_per_kg'],
                    'cement': materials['cement']['quantity'] * material_costs['cement_per_bag'],
                    'sand': materials['sand']['quantity'] * material_costs['sand_per_cubic_ft'],
                    'aggregate': materials['aggregate']['quantity'] * material_costs['aggregate_per_cubic_ft'],
                    'water': materials['water']['quantity'] * material_costs['water_per_liter']
                }
            },
            'materials': materials,
            'blueprint': blueprint,
            'schedule': {
                'total_weeks': timeline['weeks'],
                'phases': schedule[:20] if len(schedule) > 20 else schedule  # Limit for large timelines
            },
            'ai_analysis': ai_analysis,
            'risk_assessment': risk_assessment,
            'predictions': predictions,
            'optimal_strategy': optimal_strategy,
            'timestamp': datetime.now().isoformat()
        }
        
        return jsonify(results)
    
    except KeyError as e:
        logger.error(f"Missing required field: {e}")
        return jsonify({'error': f'Missing required field: {str(e)}'}), 400
    except ValueError as e:
        logger.error(f"Invalid value: {e}")
        return jsonify({'error': f'Invalid value: {str(e)}'}), 400
    except Exception as e:
        logger.exception(f"Unexpected error in /calculate: {e}")
        return jsonify({'error': 'An unexpected error occurred. Please try again.'}), 500


def get_instant_analysis(project_data):
    """
    Instant rule-based analysis without AI wait time
    """
    area = project_data['area']
    floors = project_data['floors']
    timeline = project_data['timeline']
    cost = project_data['cost']
    workers = project_data['workers']
    
    cost_per_sqyd = cost / area if area > 0 else 0
    cost_per_sqft = cost_per_sqyd / 9
    
    analysis = []
    
    # Cost analysis
    if cost_per_sqft < 1500:
        analysis.append("💰 COST ANALYSIS: Budget is economical. Focus on quality materials for structural elements. Consider upgraded fixtures for better long-term value.")
    elif cost_per_sqft < 2500:
        analysis.append("💰 COST ANALYSIS: Budget is moderate. Good balance of quality and cost. Allocate 15% contingency for unforeseen expenses.")
    else:
        analysis.append("💰 COST ANALYSIS: Premium budget allows for high-quality finishes. Invest in energy-efficient systems and premium fittings.")
    
    # Timeline analysis
    days_per_floor = timeline / floors if floors > 0 else 0
    if days_per_floor < 25:
        analysis.append("⏱️ TIMELINE: Aggressive schedule. Ensure multiple crews work parallelly. Implement strict milestone tracking.")
    elif days_per_floor < 40:
        analysis.append("⏱️ TIMELINE: Realistic timeline. Maintain consistent workforce. Include 10% buffer for weather delays.")
    else:
        analysis.append("⏱️ TIMELINE: Comfortable timeline. Use extra time for quality controls and proper curing periods.")
    
    # Workforce recommendations
    workers_per_100sqyd = (workers / area) * 100 if area > 0 else 0
    if workers_per_100sqyd < 1:
        analysis.append("👷 WORKFORCE: Consider adding more workers for faster progress. Current team may cause delays.")
    elif workers_per_100sqyd < 2:
        analysis.append("👷 WORKFORCE: Optimal team size. Ensure skilled supervision for quality control.")
    else:
        analysis.append("👷 WORKFORCE: Large team - coordinate carefully to avoid congestion. Stagger work schedules.")
    
    # Floor-specific recommendations
    if floors == 1:
        analysis.append("🏗️ STRUCTURE: Single floor construction - focus on strong foundation and proper DPC for ground moisture protection.")
    elif floors <= 3:
        analysis.append(f"🏗️ STRUCTURE: G+{floors-1} building - use M25 concrete for columns. Ensure proper beam-column joints.")
    else:
        analysis.append(f"🏗️ STRUCTURE: G+{floors-1} high-rise - require structural engineer certification. Use M30+ concrete. Consider lift provision.")
    
    # Material recommendations
    analysis.append("🧱 MATERIALS: Use ISI certified steel (Fe500D). Cement should be 53-grade OPC or PPC. Sand should be river sand or M-sand.")
    
    # Safety
    analysis.append("🦺 SAFETY: Mandatory PPE for all workers. Install safety nets above 2 floors. Keep fire extinguishers on site.")
    
    return "\n\n".join(analysis)


def get_fallback_analysis(project_data):
    """
    Fallback analysis when Ollama is unavailable.
    Returns a formatted string analysis.
    """
    area = project_data.get('area', 0)
    floors = project_data.get('floors', 1)
    timeline = project_data.get('timeline', 0)
    cost = project_data.get('cost', 0)
    
    cost_per_sqyd = cost / area if area > 0 else 0
    
    return f"""
## Construction Project Analysis (Offline Mode)

### Project Overview
- Built-up Area: {area} sq yards ({area * 9} sq ft)
- Number of Floors: {floors} (G+{max(0, floors-1)})
- Estimated Timeline: {timeline} days
- Total Budget: ₹{cost:,.0f}
- Cost per sq yard: ₹{cost_per_sqyd:,.0f}

### Key Recommendations

1. **Foundation**: Use M25 grade concrete with proper reinforcement. Ensure soil testing before excavation.

2. **Structure**: Follow IS 456 for RCC work. Use Fe500D TMT bars for seismic resistance.

3. **Timeline**: Plan for 15% buffer time for weather delays. Schedule concrete work outside monsoon.

4. **Quality Control**: Conduct cube tests every 50 cubic meters of concrete. Document all quality checks.

5. **Safety**: Mandatory PPE, safety nets above 2 floors, daily toolbox talks.

### Cost Optimization Tips
- Bulk purchase materials at project start
- Use ready-mix concrete for consistency
- Plan material delivery to avoid site congestion

*Note: This is a rule-based analysis. For AI-enhanced insights, ensure Ollama service is running.*
"""


def get_instant_predictions(project_data, costs, timeline, workers):
    """
    Instant predictions without AI calls
    """
    area = project_data['area']
    floors = project_data['floors']
    
    return {
        'cost': {
            'predicted': costs['total_cost'],
            'optimistic': int(costs['total_cost'] * 0.9),
            'pessimistic': int(costs['total_cost'] * 1.2),
            'confidence': 78,
            'factors': [
                'Material price fluctuations (±10%)',
                'Labor cost variations by season',
                'Foundation depth based on soil',
                'Finishing quality chosen'
            ]
        },
        'timeline': {
            'predicted': timeline['days'],
            'optimistic': int(timeline['days'] * 0.85),
            'pessimistic': int(timeline['days'] * 1.25),
            'confidence': 75,
            'factors': [
                'Weather conditions (monsoon delays)',
                'Material delivery schedules',
                'Permit processing time',
                'Workforce availability'
            ]
        },
        'manpower': {
            'predicted': workers['total_workers'],
            'peak': int(workers['total_workers'] * 1.4),
            'minimum': int(workers['total_workers'] * 0.6),
            'confidence': 82,
            'breakdown': workers,
            'factors': [
                'Peak during slab casting',
                'Reduced during curing periods',
                'Increased for finishing work',
                'Supervision ratio 1:10'
            ]
        },
        'ai_enhanced': False,
        'ai_insights': f"Project estimate for {area} sq yards, {floors} floors is within normal range. Key focus: foundation quality and proper curing."
    }

@app.route('/export/pdf', methods=['POST'])
def export_pdf():
    try:
        data = request.get_json()
        
        # Create PDF buffer
        buffer = io.BytesIO()
        doc = SimpleDocTemplate(buffer, pagesize=A4)
        styles = getSampleStyleSheet()
        story = []
        
        # Title
        title_style = ParagraphStyle(
            'CustomTitle',
            parent=styles['Heading1'],
            fontSize=24,
            spaceAfter=30,
            alignment=TA_CENTER
        )
        story.append(Paragraph("Construction Planning Report", title_style))
        story.append(Spacer(1, 20))
        
        # Project Information
        story.append(Paragraph("Project Information", styles['Heading2']))
        project_info = [
            ['Parameter', 'Value'],
            ['Built-up Area', f"{data['project_info']['area']} sq yards"],
            ['Number of Floors', str(data['project_info']['floors'])],
            ['Timeline', f"{data['project_info']['timeline']['days']} days ({data['project_info']['timeline']['weeks']} weeks)"]
        ]
        
        table = Table(project_info)
        table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 14),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))
        story.append(table)
        story.append(Spacer(1, 20))
        
        # Worker Requirements
        story.append(Paragraph("Worker Requirements", styles['Heading2']))
        worker_data = [['Worker Type', 'Count']]
        for worker_type, count in data['workers'].items():
            if worker_type != 'total_workers':
                worker_data.append([worker_type.replace('_', ' ').title(), str(count)])
        
        worker_table = Table(worker_data)
        worker_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 14),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))
        story.append(worker_table)
        story.append(Spacer(1, 20))
        
        # Cost Breakdown
        story.append(Paragraph("Cost Analysis", styles['Heading2']))
        cost_data = [
            ['Cost Component', 'Amount (₹)'],
            ['Labor Cost', f"₹{data['costs']['labor_cost']:,.2f}"],
            ['Material Cost', f"₹{data['costs']['material_cost']:,.2f}"],
            ['Overhead', f"₹{data['costs']['overhead']:,.2f}"],
            ['Contingency', f"₹{data['costs']['contingency']:,.2f}"],
            ['Total Cost', f"₹{data['costs']['total_cost']:,.2f}"],
            ['Cost per sq yard', f"₹{data['costs']['cost_per_sq_yard']:,.2f}"]
        ]
        
        cost_table = Table(cost_data)
        cost_table.setStyle(TableStyle([
            ('BACKGROUND', (0, 0), (-1, 0), colors.grey),
            ('TEXTCOLOR', (0, 0), (-1, 0), colors.whitesmoke),
            ('ALIGN', (0, 0), (-1, -1), 'CENTER'),
            ('FONTNAME', (0, 0), (-1, 0), 'Helvetica-Bold'),
            ('FONTSIZE', (0, 0), (-1, 0), 14),
            ('BOTTOMPADDING', (0, 0), (-1, 0), 12),
            ('BACKGROUND', (0, 1), (-1, -1), colors.beige),
            ('GRID', (0, 0), (-1, -1), 1, colors.black)
        ]))
        story.append(cost_table)
        
        # Build PDF
        doc.build(story)
        buffer.seek(0)
        
        # Encode for response
        pdf_base64 = base64.b64encode(buffer.getvalue()).decode()
        
        return jsonify({
            'success': True,
            'pdf_data': pdf_base64,
            'filename': f"construction_plan_{datetime.now().strftime('%Y%m%d_%H%M%S')}.pdf"
        })
    
    except Exception as e:
        return jsonify({'error': str(e)}), 500


@app.route('/ai-analysis', methods=['POST'])
def get_ai_enhanced_analysis():
    """
    Optional endpoint to get AI-enhanced analysis (slower, called separately)
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body must be valid JSON'}), 400
        
        # Validate inputs
        area, error = validate_positive_number(data.get('area'), 'area', min_val=MIN_AREA, max_val=MAX_AREA)
        if error:
            return jsonify({'error': error}), 400
            
        floors, error = validate_integer(data.get('floors'), 'floors', min_val=MIN_FLOORS, max_val=MAX_FLOORS)
        if error:
            return jsonify({'error': error}), 400
        
        project_data = {
            'area': area,
            'floors': floors,
            'timeline': safe_get_nested(data, 'timeline', default=90),
            'workers': safe_get_nested(data, 'workers', default=10),
            'cost': safe_get_nested(data, 'cost', default=0),
            'costs': safe_get_nested(data, 'costs', default={})
        }
        
        # Get AI analysis from Ollama
        ai_analysis = get_ai_analysis(project_data)
        
        return jsonify({
            'success': True,
            'analysis': ai_analysis
        })
    
    except Exception as e:
        logger.exception(f"Error in /ai-analysis: {e}")
        return jsonify({'error': 'Failed to generate AI analysis'}), 500


@app.route('/health')
def health_check():
    """Health check endpoint with Ollama status"""
    ollama_status = 'unknown'
    try:
        response = requests.get(f'{OLLAMA_BASE_URL}/api/tags', timeout=(2, 5))
        if response.status_code == 200:
            ollama_status = 'healthy'
        else:
            ollama_status = 'unhealthy'
    except:
        ollama_status = 'unavailable'
    
    return jsonify({
        'status': 'healthy',
        'ollama_status': ollama_status,
        'timestamp': datetime.now().isoformat()
    })

@app.route('/simulate', methods=['POST'])
def simulate():
    """
    What-if scenario simulation endpoint
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body must be valid JSON'}), 400
        
        # Validate inputs
        area, error = validate_positive_number(data.get('area'), 'area', min_val=MIN_AREA, max_val=MAX_AREA)
        if error:
            return jsonify({'error': error}), 400
            
        floors, error = validate_integer(data.get('floors'), 'floors', min_val=MIN_FLOORS, max_val=MAX_FLOORS)
        if error:
            return jsonify({'error': error}), 400
        
        base_data = {
            'area': area,
            'floors': floors,
            'timeline': safe_get_nested(data, 'timeline', default=None),
            'wages': merge_with_defaults(data.get('wages', {}), DEFAULT_WAGES),
            'costs': merge_with_defaults(data.get('costs', {}), DEFAULT_MATERIAL_COSTS),
            'original_workers': safe_get_nested(data, 'original_workers', default=None),
            'original_timeline': safe_get_nested(data, 'original_timeline', default=None),
            'original_cost': safe_get_nested(data, 'original_cost', default=None)
        }
        
        scenario_type = data.get('scenario_type', 'timeline_reduction')
        
        # Validate adjustment
        adjustment, error = validate_positive_number(
            data.get('adjustment', 10), 'adjustment', 
            min_val=0.1, max_val=100
        )
        if error:
            adjustment = 10  # Use default on error
        
        result = simulate_scenario(base_data, scenario_type, adjustment)
        
        return jsonify(result)
    
    except Exception as e:
        logger.exception(f"Error in /simulate: {e}")
        return jsonify({'error': 'Simulation failed'}), 500

@app.route('/simulate/batch', methods=['POST'])
def simulate_batch():
    """
    Run multiple what-if scenarios at once
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body must be valid JSON'}), 400
        
        # Validate inputs
        area, error = validate_positive_number(data.get('area'), 'area', min_val=MIN_AREA, max_val=MAX_AREA)
        if error:
            return jsonify({'error': error}), 400
            
        floors, error = validate_integer(data.get('floors'), 'floors', min_val=MIN_FLOORS, max_val=MAX_FLOORS)
        if error:
            return jsonify({'error': error}), 400
        
        base_data = {
            'area': area,
            'floors': floors,
            'timeline': safe_get_nested(data, 'timeline', default=None),
            'wages': merge_with_defaults(data.get('wages', {}), DEFAULT_WAGES),
            'costs': merge_with_defaults(data.get('costs', {}), DEFAULT_MATERIAL_COSTS),
            'original_workers': safe_get_nested(data, 'original_workers', default=None),
            'original_timeline': safe_get_nested(data, 'original_timeline', default=None),
            'original_cost': safe_get_nested(data, 'original_cost', default=None)
        }
        
        scenarios = data.get('scenarios', [
            {'type': 'timeline_reduction', 'adjustment': 20},
            {'type': 'timeline_extension', 'adjustment': 20},
            {'type': 'workforce_increase', 'adjustment': 25},
            {'type': 'material_cost_increase', 'adjustment': 15},
            {'type': 'add_floor', 'adjustment': 1}
        ])
        
        # Limit batch size to prevent abuse
        MAX_SCENARIOS = 10
        if len(scenarios) > MAX_SCENARIOS:
            scenarios = scenarios[:MAX_SCENARIOS]
        
        results = []
        for scenario in scenarios:
            try:
                adjustment = float(scenario.get('adjustment', 10))
                if adjustment <= 0 or adjustment > 100:
                    adjustment = 10
                result = simulate_scenario(
                    base_data, 
                    scenario.get('type', 'timeline_reduction'),
                    adjustment
                )
                results.append(result)
            except Exception as e:
                logger.warning(f"Scenario failed: {e}")
                results.append({'error': 'Scenario calculation failed'})
        
        return jsonify({'scenarios': results})
    
    except Exception as e:
        logger.exception(f"Error in /simulate/batch: {e}")
        return jsonify({'error': 'Batch simulation failed'}), 500

@app.route('/risks', methods=['POST'])
def get_risks():
    """
    Detailed risk assessment endpoint
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body must be valid JSON'}), 400
        
        # Validate inputs
        area, error = validate_positive_number(data.get('area'), 'area', min_val=MIN_AREA, max_val=MAX_AREA)
        if error:
            return jsonify({'error': error}), 400
            
        floors, error = validate_integer(data.get('floors'), 'floors', min_val=MIN_FLOORS, max_val=MAX_FLOORS)
        if error:
            return jsonify({'error': error}), 400
        
        timeline, _ = validate_integer(data.get('timeline'), 'timeline', min_val=MIN_TIMELINE, max_val=MAX_TIMELINE, default=120)
        workers, _ = validate_integer(data.get('workers'), 'workers', min_val=1, max_val=1000, default=20)
        
        # Calculate costs if not provided
        if 'costs' in data and isinstance(data['costs'], dict) and 'total_cost' in data['costs']:
            costs = data['costs']
        else:
            worker_data = calculate_workers(area, floors)
            timeline_data = {'days': timeline, 'weeks': math.ceil(timeline/7), 'months': math.ceil(timeline/30)}
            costs = calculate_costs(area, floors, worker_data, timeline_data)
        
        risk_assessment = assess_risks(area, floors, timeline, workers, costs)
        
        # Get AI risk analysis using safe wrapper
        prompt = f"""
        Analyze construction risks for: {area} sq yards, {floors} floors, {timeline} days timeline, ₹{costs.get('total_cost', 0):,.0f} budget.
        
        Identify top 3 critical risks and their mitigation strategies. Be specific and actionable.
        Format: Risk 1: [description] - Mitigation: [action]
        """
        
        ai_response, error = call_ollama(prompt, timeout=30)
        if ai_response:
            risk_assessment['ai_risk_analysis'] = ai_response
        else:
            risk_assessment['ai_risk_analysis'] = "AI analysis unavailable - rule-based assessment provided above."
        
        return jsonify(risk_assessment)
    
    except Exception as e:
        logger.exception(f"Error in /risks: {e}")
        return jsonify({'error': 'Risk assessment failed'}), 500

@app.route('/strategy', methods=['POST'])
def get_strategy():
    """
    Get optimal execution strategy
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body must be valid JSON'}), 400
        
        # Validate inputs
        area, error = validate_positive_number(data.get('area'), 'area', min_val=MIN_AREA, max_val=MAX_AREA)
        if error:
            return jsonify({'error': error}), 400
            
        floors, error = validate_integer(data.get('floors'), 'floors', min_val=MIN_FLOORS, max_val=MAX_FLOORS)
        if error:
            return jsonify({'error': error}), 400
        
        timeline, _ = validate_integer(data.get('timeline'), 'timeline', min_val=MIN_TIMELINE, max_val=MAX_TIMELINE, default=120)
        workers, _ = validate_integer(data.get('workers'), 'workers', min_val=1, max_val=1000, default=20)
        cost, _ = validate_positive_number(data.get('cost'), 'cost', default=0)
        
        project_data = {
            'area': area,
            'floors': floors,
            'timeline': timeline,
            'workers': workers,
            'cost': cost
        }
        
        strategy = get_optimal_strategy(project_data)
        
        return jsonify(strategy)
    
    except Exception as e:
        logger.exception(f"Error in /strategy: {e}")
        return jsonify({'error': 'Strategy generation failed'}), 500

@app.route('/predict', methods=['POST'])
def predict():
    """
    AI-powered predictions endpoint
    """
    try:
        data = request.get_json()
        if not data:
            return jsonify({'error': 'Request body must be valid JSON'}), 400
        
        # Validate inputs
        area, error = validate_positive_number(data.get('area'), 'area', min_val=MIN_AREA, max_val=MAX_AREA)
        if error:
            return jsonify({'error': error}), 400
            
        floors, error = validate_integer(data.get('floors'), 'floors', min_val=MIN_FLOORS, max_val=MAX_FLOORS)
        if error:
            return jsonify({'error': error}), 400
        
        workers = calculate_workers(area, floors)
        timeline = calculate_timeline(area, floors, workers['total_workers'])
        costs = calculate_costs(area, floors, workers, timeline)
        
        project_data = {
            'area': area,
            'floors': floors,
            'timeline': timeline['days'],
            'workers': workers['total_workers'],
            'cost': costs['total_cost'],
            'costs': costs
        }
        
        predictions = get_ai_predictions(project_data)
        
        return jsonify(predictions)
    
    except Exception as e:
        logger.exception(f"Error in /predict: {e}")
        return jsonify({'error': 'Prediction failed'}), 500

if __name__ == '__main__':
    logger.info("Starting BuildWise backend server...")
    app.run(debug=True, host='0.0.0.0', port=5000)
