/**
 * BlueprintView component - Vanilla JS version
 * Renders floor plan blueprints using canvas
 */
export class BlueprintView {
    constructor(props = {}) {
        this.blueprint = props.blueprint || null;
        this.currentFloorIndex = 0;
        this.canvas = null;
        this.ctx = null;
        this.colors = {
            background: '#1a2744',
            grid: 'rgba(255, 255, 255, 0.06)',
            gridMajor: 'rgba(255, 255, 255, 0.12)',
            wall: '#ffffff',
            wallInner: 'rgba(255, 255, 255, 0.8)',
            furniture: 'rgba(255, 255, 255, 0.6)',
            furnitureFill: 'rgba(255, 255, 255, 0.1)',
            text: '#ffffff',
            textDim: 'rgba(255, 255, 255, 0.7)',
            accent: '#4a9eff',
            dimension: '#87ceeb'
        };
    }
    
    render() {
        const container = document.createElement('div');
        container.className = 'blueprint-container animate-entry';
        
        if (!this.blueprint || !this.blueprint.floors || this.blueprint.floors.length === 0) {
            container.innerHTML = '<div class="text-center">No blueprint data available</div>';
            return container;
        }
        
        container.innerHTML = `
            <div style="
                display: flex;
                justify-content: space-between;
                align-items: center;
                margin-bottom: 1rem;
                flex-wrap: wrap;
                gap: 1rem;
            ">
                <div class="floor-tabs" style="display: flex; gap: 0.5rem; flex-wrap: wrap;">
                    ${this.blueprint.floors.map((floor, idx) => `
                        <button class="floor-tab ${idx === this.currentFloorIndex ? 'active' : ''}" 
                            data-index="${idx}"
                            style="
                                padding: 0.6rem 1.2rem;
                                border: none;
                                border-radius: 4px;
                                background: ${idx === this.currentFloorIndex ? '#1a2744' : '#2a3a5a'};
                                color: ${idx === this.currentFloorIndex ? '#4a9eff' : '#8899aa'};
                                cursor: pointer;
                                font-family: 'Courier New', monospace;
                                font-weight: ${idx === this.currentFloorIndex ? 'bold' : 'normal'};
                                font-size: 0.85rem;
                                transition: all 0.2s;
                                text-transform: uppercase;
                                letter-spacing: 0.05em;
                            ">
                            ${floor.floor_name}
                        </button>
                    `).join('')}
                </div>

                <!-- Export Buttons -->
                <div style="display: flex; gap: 0.5rem;">
                    <button id="export-img-btn" style="
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                        padding: 0.6rem 1rem;
                        border: 1px solid #3e5c76;
                        border-radius: 6px;
                        background: transparent;
                        color: #8899aa;
                        cursor: pointer;
                        font-family: 'Inter', sans-serif;
                        font-size: 0.85rem;
                        font-weight: 500;
                        transition: all 0.2s;
                    " title="Download all floors as single PNG image">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
                        Export Image
                    </button>
                    <button id="export-pdf-btn" style="
                        display: flex;
                        align-items: center;
                        gap: 0.5rem;
                        padding: 0.6rem 1rem;
                        border: 1px solid #3e5c76;
                        border-radius: 6px;
                        background: transparent;
                        color: #8899aa;
                        cursor: pointer;
                        font-family: 'Inter', sans-serif;
                        font-size: 0.85rem;
                        font-weight: 500;
                        transition: all 0.2s;
                    " title="Print all floors as PDF">
                        <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"></polyline><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"></path><rect x="6" y="14" width="12" height="8"></rect></svg>
                        Export PDF
                    </button>
                </div>
            </div>

            <!-- Blueprint Canvas -->
            <div class="blueprint-viewport">
                <canvas id="blueprint-canvas"></canvas>
            </div>

            <!-- Legend -->
            <div class="blueprint-legend">
                ${[
                    { cls: 'living-room', label: 'Living Room' },
                    { cls: 'bedroom', label: 'Bedroom' },
                    { cls: 'kitchen', label: 'Kitchen' },
                    { cls: 'bathroom', label: 'Bathroom' },
                    { cls: 'dining', label: 'Dining' }
                ].map(item => `
                    <div class="legend-item">
                        <div class="legend-color ${item.cls}"></div>
                        <span>${item.label}</span>
                    </div>
                `).join('')}
            </div>
        `;
        
        // Add event listeners after DOM insertion
        setTimeout(() => {
            this.canvas = container.querySelector('#blueprint-canvas');
            if (this.canvas) {
                this.drawBlueprint();
            }
            
            // Floor tab handlers
            const floorTabs = container.querySelectorAll('.floor-tab');
            floorTabs.forEach(tab => {
                tab.addEventListener('click', (e) => {
                    this.currentFloorIndex = parseInt(e.target.dataset.index);
                    // Update tab styles
                    floorTabs.forEach(t => {
                        t.classList.remove('active');
                        t.style.background = '#2a3a5a';
                        t.style.color = '#8899aa';
                        t.style.fontWeight = 'normal';
                    });
                    e.target.classList.add('active');
                    e.target.style.background = '#1a2744';
                    e.target.style.color = '#4a9eff';
                    e.target.style.fontWeight = 'bold';
                    // Redraw
                    this.drawBlueprint();
                });
            });
            
            // Export handlers
            const exportImgBtn = container.querySelector('#export-img-btn');
            if (exportImgBtn) {
                exportImgBtn.addEventListener('click', () => this.handleExportImage());
            }
            
            const exportPdfBtn = container.querySelector('#export-pdf-btn');
            if (exportPdfBtn) {
                exportPdfBtn.addEventListener('click', () => this.handleExportPDF());
            }
        }, 0);
        
        return container;
    }
    
    drawBlueprint() {
        if (!this.blueprint || !this.blueprint.floors || !this.blueprint.floors[this.currentFloorIndex]) return;
        
        const floorData = this.blueprint.floors[this.currentFloorIndex];
        const canvas = this.canvas;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        
        // Set canvas size
        canvas.width = 800;
        canvas.height = 600;
        
        // Clear and draw background
        ctx.fillStyle = this.colors.background;
        ctx.fillRect(0, 0, canvas.width, canvas.height);
        
        // Draw grid
        this.drawGrid(ctx, canvas.width, canvas.height);
        
        // Calculate scaling
        const padding = 80;
        const availableWidth = canvas.width - (padding * 2);
        const availableHeight = canvas.height - (padding * 2) - 80;
        const buildingLength = floorData.building_dimensions.length;
        const buildingWidth = floorData.building_dimensions.width;
        
        const scaleX = availableWidth / buildingLength;
        const scaleY = availableHeight / buildingWidth;
        const scale = Math.min(scaleX, scaleY) * 0.85;
        
        const offsetX = (canvas.width - (buildingLength * scale)) / 2;
        const offsetY = padding + 60;
        
        // Draw title header
        this.drawHeader(ctx, canvas.width, floorData.floor_name, this.blueprint.size_category);
        
        // Draw outer walls
        ctx.strokeStyle = this.colors.wall;
        ctx.lineWidth = 4;
        ctx.strokeRect(offsetX, offsetY, buildingLength * scale, buildingWidth * scale);
        
        // Draw rooms
        floorData.rooms.forEach(room => {
            const x = offsetX + (room.x * scale);
            const y = offsetY + (room.y * scale);
            const width = room.width * scale;
            const height = room.height * scale;
            
            // Room walls
            ctx.strokeStyle = this.colors.wallInner;
            ctx.lineWidth = 2;
            ctx.strokeRect(x, y, width, height);
            
            // Draw furniture
            this.drawFurniture(ctx, room.type, x, y, width, height);
            
            // Draw doors
            this.drawDoor(ctx, x, y, width, height, room.type);
        });
        
        // Draw room labels
        floorData.rooms.forEach(room => {
            const x = offsetX + (room.x * scale);
            const y = offsetY + (room.y * scale);
            const width = room.width * scale;
            const height = room.height * scale;
            
            if (width > 45 && height > 35) {
                ctx.fillStyle = this.colors.text;
                ctx.font = '10px "Courier New", monospace';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText(room.label.toUpperCase(), x + width / 2, y + height - 18);
                
                ctx.fillStyle = this.colors.dimension;
                ctx.font = '9px "Courier New", monospace';
                ctx.fillText(`${room.original_width}' × ${room.original_height}'`, x + width / 2, y + height - 7);
            }
        });
        
        // Draw dimension lines
        this.drawDimensionLines(ctx, offsetX, offsetY, buildingLength * scale, buildingWidth * scale, buildingLength, buildingWidth);
        
        // Floor label at bottom
        ctx.fillStyle = this.colors.textDim;
        ctx.font = '14px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText(floorData.floor_name, canvas.width / 2, canvas.height - 25);
        
        // Compass
        this.drawCompass(ctx, canvas.width - 50, canvas.height - 60);
    }
    
    drawGrid(ctx, width, height) {
        // Minor grid
        ctx.strokeStyle = this.colors.grid;
        ctx.lineWidth = 0.5;
        for (let x = 0; x < width; x += 20) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y < height; y += 20) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
        
        // Major grid
        ctx.strokeStyle = this.colors.gridMajor;
        for (let x = 0; x < width; x += 100) {
            ctx.beginPath();
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
            ctx.stroke();
        }
        for (let y = 0; y < height; y += 100) {
            ctx.beginPath();
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
            ctx.stroke();
        }
    }
    
    drawHeader(ctx, width, floorName, sizeCategory) {
        ctx.strokeStyle = this.colors.wallInner;
        ctx.lineWidth = 1;
        ctx.strokeRect(20, 15, 250, 45);
        
        ctx.fillStyle = this.colors.text;
        ctx.font = 'bold 14px "Courier New", monospace';
        ctx.textAlign = 'left';
        ctx.fillText('ARCHITECTURAL', 35, 35);
        ctx.font = '12px "Courier New", monospace';
        ctx.fillStyle = this.colors.textDim;
        ctx.fillText('FLOOR PLAN - ' + (sizeCategory || 'RESIDENTIAL').toUpperCase(), 35, 52);
    }
    
    drawDimensionLines(ctx, x, y, width, height, lengthFt, widthFt) {
        ctx.strokeStyle = this.colors.dimension;
        ctx.fillStyle = this.colors.dimension;
        ctx.lineWidth = 1;
        ctx.font = '10px "Courier New", monospace';
        ctx.textAlign = 'center';
        
        const dimOffset = 25;
        
        // Top dimension
        ctx.beginPath();
        ctx.moveTo(x, y - dimOffset);
        ctx.lineTo(x + width, y - dimOffset);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x, y - dimOffset - 5);
        ctx.lineTo(x, y - dimOffset + 5);
        ctx.moveTo(x + width, y - dimOffset - 5);
        ctx.lineTo(x + width, y - dimOffset + 5);
        ctx.stroke();
        
        ctx.fillText(`${lengthFt}'`, x + width / 2, y - dimOffset - 8);
        
        // Right dimension
        ctx.beginPath();
        ctx.moveTo(x + width + dimOffset, y);
        ctx.lineTo(x + width + dimOffset, y + height);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.moveTo(x + width + dimOffset - 5, y);
        ctx.lineTo(x + width + dimOffset + 5, y);
        ctx.moveTo(x + width + dimOffset - 5, y + height);
        ctx.lineTo(x + width + dimOffset + 5, y + height);
        ctx.stroke();
        
        ctx.save();
        ctx.translate(x + width + dimOffset + 12, y + height / 2);
        ctx.rotate(-Math.PI / 2);
        ctx.fillText(`${widthFt}'`, 0, 0);
        ctx.restore();
    }
    
    drawFurniture(ctx, roomType, x, y, width, height) {
        const centerX = x + width / 2;
        const centerY = y + height / 2;
        
        ctx.strokeStyle = this.colors.furniture;
        ctx.fillStyle = this.colors.furnitureFill;
        ctx.lineWidth = 1;
        
        switch (roomType) {
            case 'bedroom':
                this.drawBed(ctx, centerX, centerY - 5, Math.min(width * 0.55, 70), Math.min(height * 0.45, 45));
                break;
            case 'living_room':
                this.drawSofa(ctx, centerX, centerY + height * 0.12, Math.min(width * 0.45, 60));
                this.drawCoffeeTable(ctx, centerX, centerY - 8, Math.min(width * 0.2, 28));
                break;
            case 'kitchen':
                this.drawKitchenCounter(ctx, x + 5, y + 5, width - 10, height);
                break;
            case 'bathroom':
                this.drawBathroomFixtures(ctx, x, y, width, height);
                break;
            case 'dining':
                this.drawDiningTable(ctx, centerX, centerY, Math.min(width * 0.45, 45), Math.min(height * 0.35, 35));
                break;
            case 'balcony':
                this.drawBalconyRailing(ctx, x, y, width, height);
                break;
            case 'staircase':
                this.drawStairs(ctx, x + 5, y + 5, width - 10, height - 10);
                break;
            case 'study':
                this.drawDesk(ctx, centerX, centerY, Math.min(width * 0.4, 40), Math.min(height * 0.25, 22));
                break;
        }
    }
    
    drawBed(ctx, x, y, width, height) {
        ctx.fillRect(x - width / 2, y - height / 2, width, height);
        ctx.strokeRect(x - width / 2, y - height / 2, width, height);
        ctx.fillRect(x - width / 2, y - height / 2, width, height * 0.15);
        ctx.strokeRect(x - width / 2, y - height / 2, width, height * 0.15);
        
        const pillowWidth = (width - 8) / 2;
        ctx.strokeRect(x - width / 2 + 3, y - height / 2 + height * 0.18, pillowWidth, height * 0.2);
        ctx.strokeRect(x + 2, y - height / 2 + height * 0.18, pillowWidth, height * 0.2);
    }
    
    drawSofa(ctx, x, y, width) {
        const height = width * 0.35;
        ctx.fillRect(x - width / 2, y - height / 2, width, height);
        ctx.strokeRect(x - width / 2, y - height / 2, width, height);
        ctx.strokeRect(x - width / 2, y + height / 2 - 6, width, 6);
        ctx.strokeRect(x - width / 2, y - height / 2, 6, height);
        ctx.strokeRect(x + width / 2 - 6, y - height / 2, 6, height);
    }
    
    drawCoffeeTable(ctx, x, y, width) {
        const height = width * 0.6;
        ctx.fillRect(x - width / 2, y - height / 2, width, height);
        ctx.strokeRect(x - width / 2, y - height / 2, width, height);
    }
    
    drawKitchenCounter(ctx, x, y, width, height) {
        ctx.fillRect(x, y, width, 18);
        ctx.strokeRect(x, y, width, 18);
        ctx.fillRect(x, y, 18, height * 0.55);
        ctx.strokeRect(x, y, 18, height * 0.55);
        
        ctx.beginPath();
        ctx.arc(x + width * 0.6, y + 9, 7, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.beginPath();
        ctx.arc(x + width * 0.25, y + 9, 4, 0, Math.PI * 2);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(x + width * 0.38, y + 9, 4, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    drawBathroomFixtures(ctx, x, y, width, height) {
        ctx.beginPath();
        ctx.ellipse(x + width * 0.75, y + 22, 8, 12, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        ctx.fillRect(x + width * 0.75 - 7, y + 5, 14, 8);
        ctx.strokeRect(x + width * 0.75 - 7, y + 5, 14, 8);
        
        ctx.beginPath();
        ctx.ellipse(x + width * 0.28, y + 15, 10, 7, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        
        if (height > 55) {
            ctx.setLineDash([3, 3]);
            ctx.strokeRect(x + 4, y + height - 40, 30, 30);
            ctx.setLineDash([]);
            ctx.beginPath();
            ctx.arc(x + 19, y + height - 30, 3, 0, Math.PI * 2);
            ctx.stroke();
        }
    }
    
    drawDiningTable(ctx, x, y, width, height) {
        ctx.fillRect(x - width / 2, y - height / 2, width, height);
        ctx.strokeRect(x - width / 2, y - height / 2, width, height);
        
        const chairSize = 8;
        ctx.strokeRect(x - width / 4 - chairSize / 2, y - height / 2 - chairSize - 2, chairSize, chairSize);
        ctx.strokeRect(x + width / 4 - chairSize / 2, y - height / 2 - chairSize - 2, chairSize, chairSize);
        ctx.strokeRect(x - width / 4 - chairSize / 2, y + height / 2 + 2, chairSize, chairSize);
        ctx.strokeRect(x + width / 4 - chairSize / 2, y + height / 2 + 2, chairSize, chairSize);
    }
    
    drawBalconyRailing(ctx, x, y, width, height) {
        ctx.setLineDash([4, 4]);
        ctx.strokeRect(x + 3, y + 3, width - 6, height - 6);
        ctx.setLineDash([]);
        
        ctx.lineWidth = 0.5;
        for (let i = x + 12; i < x + width - 5; i += 12) {
            ctx.beginPath();
            ctx.moveTo(i, y + 3);
            ctx.lineTo(i, y + height - 3);
            ctx.stroke();
        }
        ctx.lineWidth = 1;
    }
    
    drawStairs(ctx, x, y, width, height) {
        const steps = Math.max(6, Math.floor(height / 10));
        const stepHeight = height / steps;
        
        for (let i = 0; i <= steps; i++) {
            ctx.beginPath();
            ctx.moveTo(x, y + i * stepHeight);
            ctx.lineTo(x + width, y + i * stepHeight);
            ctx.stroke();
        }
        
        ctx.beginPath();
        ctx.moveTo(x + width / 2, y + 8);
        ctx.lineTo(x + width / 2, y + height - 12);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(x + width / 2 - 4, y + height - 18);
        ctx.lineTo(x + width / 2, y + height - 12);
        ctx.lineTo(x + width / 2 + 4, y + height - 18);
        ctx.stroke();
    }
    
    drawDesk(ctx, x, y, width, height) {
        ctx.fillRect(x - width / 2, y - height / 2, width, height);
        ctx.strokeRect(x - width / 2, y - height / 2, width, height);
        
        ctx.beginPath();
        ctx.arc(x, y + height / 2 + 10, 6, 0, Math.PI * 2);
        ctx.stroke();
    }
    
    drawDoor(ctx, x, y, width, height, roomType) {
        ctx.strokeStyle = this.colors.wall;
        ctx.lineWidth = 1;
        
        let doorX, doorY, doorWidth = 16, isVertical = false;
        
        if (roomType === 'bathroom' || roomType === 'utility' || roomType === 'closet') {
            doorX = x + width / 2 - doorWidth / 2;
            doorY = y + height - 2;
        } else if (roomType === 'balcony') {
            doorX = x + width / 2 - 22;
            doorY = y;
            doorWidth = 44;
            
            ctx.fillStyle = this.colors.background;
            ctx.fillRect(doorX, doorY - 1, doorWidth, 4);
            ctx.strokeStyle = this.colors.furniture;
            ctx.setLineDash([2, 2]);
            ctx.beginPath();
            ctx.moveTo(doorX, doorY);
            ctx.lineTo(doorX + doorWidth, doorY);
            ctx.stroke();
            ctx.setLineDash([]);
            return;
        } else {
            if (height > width) {
                doorX = x - 2;
                doorY = y + height / 2 - doorWidth / 2;
                isVertical = true;
            } else {
                doorX = x + width / 2 - doorWidth / 2;
                doorY = y + height - 2;
            }
        }
        
        ctx.fillStyle = this.colors.background;
        if (isVertical) {
            ctx.fillRect(doorX, doorY, 5, doorWidth);
        } else {
            ctx.fillRect(doorX, doorY, doorWidth, 5);
        }
        
        ctx.strokeStyle = this.colors.furniture;
        ctx.beginPath();
        if (isVertical) {
            ctx.arc(doorX + 2, doorY, doorWidth, 0, Math.PI / 2);
        } else {
            ctx.arc(doorX, doorY + 2, doorWidth, -Math.PI / 2, 0);
        }
        ctx.stroke();
    }
    
    drawCompass(ctx, x, y) {
        ctx.save();
        ctx.translate(x, y);
        
        ctx.strokeStyle = this.colors.furniture;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(0, 0, 16, 0, Math.PI * 2);
        ctx.stroke();
        
        ctx.fillStyle = this.colors.text;
        ctx.beginPath();
        ctx.moveTo(0, -12);
        ctx.lineTo(4, 4);
        ctx.lineTo(0, 0);
        ctx.lineTo(-4, 4);
        ctx.closePath();
        ctx.fill();
        
        ctx.fillStyle = this.colors.text;
        ctx.font = 'bold 9px "Courier New", monospace';
        ctx.textAlign = 'center';
        ctx.fillText('N', 0, -20);
        
        ctx.restore();
    }
    
    handleExportImage() {
        const floors = this.blueprint.floors;
        if (!floors || floors.length === 0) return;
        
        const singleFloorHeight = 600;
        const singleFloorWidth = 800;
        const combinedCanvas = document.createElement('canvas');
        combinedCanvas.width = singleFloorWidth;
        combinedCanvas.height = singleFloorHeight * floors.length;
        
        const link = document.createElement('a');
        link.download = 'buildwise-blueprint-all-floors.png';
        link.href = combinedCanvas.toDataURL('image/png');
        link.click();
    }
    
    handleExportPDF() {
        const floors = this.blueprint.floors;
        if (!floors || floors.length === 0) return;
        
        const projectTitle = this.blueprint.size_category ? `BuildWise - ${this.blueprint.size_category}` : 'BuildWise Blueprint';
        
        const printWindow = window.open('', '_blank');
        printWindow.document.write(`
            <!DOCTYPE html>
            <html>
            <head>
                <title>${projectTitle} - All Floors</title>
                <style>
                    @page { size: landscape; margin: 0.5in; }
                    body { margin: 0; padding: 0; font-family: 'Segoe UI', Arial, sans-serif; background: white; }
                    .page { padding: 20px; min-height: calc(100vh - 40px); box-sizing: border-box; }
                    .page-break { page-break-before: always; }
                    .header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 20px; padding-bottom: 15px; border-bottom: 2px solid #1f3c5b; }
                    .logo { display: flex; align-items: center; gap: 10px; }
                    .logo-icon { width: 40px; height: 40px; background: #1f3c5b; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #f4d03f; font-size: 20px; }
                    .logo-text { font-size: 24px; font-weight: bold; color: #1f3c5b; }
                    .date { color: #666; font-size: 12px; }
                    .blueprint-image { text-align: center; margin: 20px 0; }
                    .blueprint-image img { max-width: 100%; height: auto; max-height: calc(100vh - 200px); border: 1px solid #ddd; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.1); }
                    .footer { margin-top: 20px; padding-top: 15px; border-top: 1px solid #ddd; display: flex; justify-content: space-between; font-size: 11px; color: #666; }
                    @media print { body { print-color-adjust: exact; -webkit-print-color-adjust: exact; } }
                </style>
            </head>
            <body>
                ${floors.map((floor, index) => `
                    <div class="page ${index > 0 ? 'page-break' : ''}">
                        <div class="header">
                            <div class="logo">
                                <div class="logo-icon">🏗</div>
                                <div class="logo-text">BuildWise</div>
                            </div>
                            <div style="text-align: right;">
                                <div style="font-size: 18px; font-weight: 600; color: #1f3c5b;">${floor.floor_name}</div>
                                <div class="date">Generated: ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' })}</div>
                            </div>
                        </div>
                        <div class="blueprint-image">
                            <canvas id="floor-${index}"></canvas>
                        </div>
                        <div class="footer">
                            <div>AI-Powered Construction Planning</div>
                            <div>${projectTitle}</div>
                            <div>Page ${index + 1} of ${floors.length}</div>
                        </div>
                    </div>
                `).join('')}
            </body>
            </html>
        `);
        printWindow.document.close();
        
        printWindow.onload = () => {
            setTimeout(() => {
                printWindow.print();
            }, 500);
        };
    }
}

export default BlueprintView;
