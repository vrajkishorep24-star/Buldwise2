# Construction Planning System

An AI-powered construction project planning web application that uses IBM Granite 3.3 2B model (via Ollama) to provide intelligent construction estimates, blueprints, schedules, and cost analysis.

## Features

- **Worker Requirements Calculator** - Calculate masons, helpers, steel workers, carpenters, and supervisors needed
- **Timeline Estimator** - Generate realistic construction schedules with week-by-week breakdown
- **Cost Breakdown Engine** - Detailed cost analysis including labor, materials, overhead, and contingency
- **Material Requirements Calculator** - Estimate steel, cement, sand, aggregate, and water requirements
- **Blueprint Generator** - Professional architectural floor plans with room layouts
- **Weekly Schedule Generator** - Detailed activity breakdown from site prep to handover
- **AI-Powered Recommendations** - Intelligent insights using IBM Granite 3.3 2B model

## Technology Stack

- **Backend:** Flask (Python 3.8+)
- **AI Model:** IBM Granite 3.3 2B via Ollama
- **Frontend:** HTML5, CSS3, JavaScript (Vanilla)
- **Charts:** Chart.js
- **PDF Export:** ReportLab
- **Runtime:** Ollama for local LLM execution

## Prerequisites

1. Python 3.8 or higher
2. Ollama installed and running
3. IBM Granite 3.3 2B model pulled in Ollama

## Installation

### 1. Clone the Repository

```bash
git clone <repository-url>
cd construction-planning-system
```

### 2. Install Python Dependencies

```bash
pip install -r requirements.txt
```

### 3. Install and Setup Ollama

#### For Windows:
```bash
# Download and install Ollama from https://ollama.ai/
# After installation, run in PowerShell or Command Prompt:
ollama pull granite3.3-2b
ollama serve
```

#### For macOS/Linux:
```bash
curl -fsSL https://ollama.ai/install.sh | sh
ollama pull granite3.3-2b
ollama serve
```

### 4. Run the Application

```bash
python app.py
```

The Flask backend and vanilla UI will be available at `http://localhost:5000`.

## Usage

### Basic Usage

1. Open your web browser and go to `http://localhost:5000`
2. Enter project parameters:
   - Built-up Area (in square yards)
   - Number of Floors (G+0 to G+4)
   - Optional: Desired Timeline (in days)
3. Customize wage rates and material costs (optional)
4. Click "Generate Construction Plan"
5. View results in different tabs:
   - Overview: Project summary
   - Workers: Workforce requirements
   - Timeline: Project duration
   - Costs: Detailed cost breakdown
   - Materials: Material quantities
   - Blueprint: Floor plan visualization
   - Schedule: Week-by-week activities
   - AI Insights: AI-powered recommendations

### Advanced Features

#### Custom Wage Rates
Expand the "Daily Wage Rates" section to customize:
- Mason wages (₹800 default)
- Helper wages (₹600 default)
- Steel Worker wages (₹900 default)
- Carpenter wages (₹850 default)
- Supervisor wages (₹1200 default)

#### Custom Material Costs
Expand the "Material Costs" section to adjust:
- Steel price per kg
- Cement price per bag
- Sand price per cubic ft
- Aggregate price per cubic ft
- Water price per liter

#### Export Options
- **PDF Export:** Generate a professional PDF report
- **JSON Export:** Download raw data for further analysis

## API Endpoints

### POST /calculate
Main calculation endpoint for generating construction plans.

**Request Body:**
```json
{
    "area": 1000,
    "floors": 3,
    "timeline": 120,
    "wages": {
        "mason": 800,
        "helper": 600,
        "steel_worker": 900,
        "carpenter": 850,
        "supervisor": 1200
    },
    "costs": {
        "steel_per_kg": 65,
        "cement_per_bag": 350,
        "sand_per_cubic_ft": 50,
        "aggregate_per_cubic_ft": 45,
        "water_per_liter": 0.5
    }
}
```

**Response:**
```json
{
    "project_info": {
        "area": 1000,
        "floors": 3,
        "timeline": {
            "days": 120,
            "weeks": 18,
            "months": 4
        }
    },
    "workers": {
        "masons": 10,
        "helpers": 20,
        "steel_workers": 6,
        "carpenters": 10,
        "supervisors": 5,
        "total_workers": 51
    },
    "costs": {
        "labor_cost": 4896000,
        "material_cost": 5508000,
        "overhead": 1560600,
        "contingency": 520200,
        "total_cost": 12484800,
        "cost_per_sq_yard": 12484.8
    },
    "materials": {
        "steel": {"quantity": 40500, "unit": "kg"},
        "cement": {"quantity": 3600, "unit": "bags (50kg each)"},
        "sand": {"quantity": 2250, "unit": "cubic ft"},
        "aggregate": {"quantity": 3150, "unit": "cubic ft"},
        "water": {"quantity": 200000, "unit": "liters"}
    },
    "blueprint": {
        "building_dimensions": {
            "length": 38.73,
            "width": 25.82,
            "total_area": 9000
        },
        "layout": {
            "bedrooms": 2,
            "living_rooms": 1,
            "kitchens": 1,
            "bathrooms": 2,
            "dining_rooms": 1
        },
        "rooms": [...],
        "floors": 3
    },
    "schedule": [...],
    "ai_analysis": {...},
    "timestamp": "2024-01-01T12:00:00"
}
```

### POST /export/pdf
Export construction plan to PDF.

**Request Body:** Same as /calculate endpoint response

**Response:**
```json
{
    "success": true,
    "pdf_data": "base64-encoded-pdf",
    "filename": "construction_plan_20240101_120000.pdf"
}
```

### GET /health
Health check endpoint.

**Response:**
```json
{
    "status": "healthy",
    "timestamp": "2024-01-01T12:00:00"
}
```

## Calculation Algorithms

### Worker Requirements
- Base: 1 mason per 100 sq yards
- Helpers: 2 helpers per mason
- Steel Workers: 1 per 500 sq yards
- Carpenters: 1 per 300 sq yards
- Supervisors: 1 per 10 workers
- Floor multiplier: 1 + (floors - 1) × 0.3

### Timeline Estimation
- Base: 50 days per 1000 sq yards for G+0
- Additional floors: +20 days per floor
- Complexity factor: ×1.2 for G+3 and above
- Worker adjustment: Timeline scales inversely with workforce

### Material Quantities
- Steel: 4.5 kg per sq ft
- Cement: 0.4 bags per sq ft (50 kg bags)
- Sand: 2.5 cubic ft per 100 sq ft
- Aggregate: 3.5 cubic ft per 100 sq ft
- Water: 200 liters per sq yard
- Floor multiplier: 1 + (floors - 1) × 0.8

### Cost Structure
- Labor costs: Workers × Days × Wage rates
- Material costs: Area × Standard material rates
- Overhead: 15% of (labor + materials)
- Contingency: 5% of direct costs

## Test Cases

### Test Case 1: Standard Residential Building
- **Input:** 1000 sq yards, G+2 (3 floors)
- **Expected Output:**
  - Workers: 5-6 masons, 10-12 helpers
  - Timeline: 120-140 days
  - Total cost: ₹1.2-1.5 crore

### Test Case 2: Accelerated Timeline
- **Input:** 1500 sq yards, 90 days timeline
- **Expected Output:**
  - Increased workforce
  - Higher costs
  - Feasibility warnings

### Test Case 3: Large Complex Building
- **Input:** 2000 sq yards, G+3 (4 floors)
- **Expected Output:**
  - Detailed multi-phase schedule
  - Comprehensive blueprint
  - All finishing works included

## Troubleshooting

### Ollama Connection Issues
1. Ensure Ollama is running: `ollama serve`
2. Verify model is installed: `ollama list`
3. Check if granite3.3-2b is available: `ollama pull granite3.3-2b`

### Port Already in Use
```bash
# On Windows
netstat -ano | findstr :5000
taskkill /PID <PID> /F

# On macOS/Linux
lsof -ti:5000 | xargs kill -9
```

### Python Dependencies
```bash
# If you encounter import errors
pip install --upgrade -r requirements.txt
```

## Project Structure

```
construction-planning-system/
├── app.py                    # Main Flask application
├── requirements.txt          # Python dependencies
├── README.md                # This file
├── vanilla-frontend/        # Main frontend (HTML/CSS/JS)
│   ├── index.html
│   ├── css/
│   └── js/
├── templates/
│   └── index.html           # Legacy UI template
└── static/
    ├── css/
    │   └── style.css       # Legacy styling
    └── js/
        └── script.js       # Legacy frontend logic
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions:
- Create an issue in the repository
- Check the troubleshooting section
- Review the API documentation

## Acknowledgments

- IBM Granite 3.3 2B model for AI-powered insights
- Ollama for local LLM execution
- Chart.js for data visualization
- ReportLab for PDF generation
