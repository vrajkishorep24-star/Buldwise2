// Phase colors
const phaseColors = ['#3498db', '#27ae60', '#9b59b6', '#e67e22', '#e74c3c', '#1abc9c', '#34495e', '#f39c12'];

/**
 * ScheduleView component - Vanilla JS version
 * Displays construction schedule phases
 */
export class ScheduleView {
    constructor(props = {}) {
        this.schedule = props.schedule || null;
    }
    
    render() {
        const container = document.createElement('div');
        container.className = 'schedule-container animate-entry';
        
        if (!this.schedule || !this.schedule.phases) {
            container.innerHTML = '<div class="text-center">No schedule data available</div>';
            return container;
        }
        
        const totalWeeks = this.schedule.phases.reduce((max, p) => Math.max(max, p.week || 0), 0);
        const totalActivities = this.schedule.phases.reduce((sum, p) => sum + (p.activities?.length || 0), 0);
        
        container.innerHTML = `
            <!-- Summary Header -->
            <div style="
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
                gap: 1rem;
                margin-bottom: 1.5rem;
            ">
                <div style="
                    background: linear-gradient(135deg, var(--primary) 0%, var(--primary-dark) 100%);
                    color: white;
                    padding: 1.25rem;
                    border-radius: 10px;
                    text-align: center;
                ">
                    <div style="font-size: 2rem; font-weight: 700;">${this.schedule.phases.length}</div>
                    <div style="font-size: 0.8rem; opacity: 0.9; text-transform: uppercase;">Total Phases</div>
                </div>
                <div style="
                    background: var(--bg-surface);
                    border: 1px solid var(--border);
                    padding: 1.25rem;
                    border-radius: 10px;
                    text-align: center;
                ">
                    <div style="font-size: 2rem; font-weight: 700; color: var(--primary-dark);">${totalWeeks}</div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary); text-transform: uppercase;">Total Weeks</div>
                </div>
                <div style="
                    background: var(--bg-surface);
                    border: 1px solid var(--border);
                    padding: 1.25rem;
                    border-radius: 10px;
                    text-align: center;
                ">
                    <div style="font-size: 2rem; font-weight: 700; color: #27ae60;">${totalActivities}</div>
                    <div style="font-size: 0.8rem; color: var(--text-secondary); text-transform: uppercase;">Activities</div>
                </div>
            </div>

            <!-- Timeline Progress Bar -->
            <div style="
                background: var(--bg-surface);
                border: 1px solid var(--border);
                border-radius: 10px;
                padding: 1rem 1.5rem;
                margin-bottom: 1.5rem;
            ">
                <div style="font-size: 0.85rem; font-weight: 600; margin-bottom: 0.75rem; color: var(--primary-dark);">
                    Project Timeline Overview
                </div>
                <div style="display: flex; height: 32px; border-radius: 6px; overflow: hidden; background: #f0f2f5;">
                    ${this.schedule.phases.map((phase, idx) => `
                        <div style="
                            flex: 1;
                            background: ${phaseColors[idx % phaseColors.length]};
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: white;
                            font-size: 0.7rem;
                            font-weight: 600;
                            border-right: ${idx < this.schedule.phases.length - 1 ? '2px solid white' : 'none'};
                            cursor: pointer;
                            transition: opacity 0.2s;
                        " title="${phase.phase_name}">
                            W${phase.week}
                        </div>
                    `).join('')}
                </div>
                <div style="display: flex; justify-content: space-between; margin-top: 0.5rem; font-size: 0.7rem; color: var(--text-secondary);">
                    <span>Start</span>
                    <span>Week ${totalWeeks}</span>
                </div>
            </div>

            <!-- Phase Cards Grid -->
            <div style="
                display: grid;
                grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                gap: 1rem;
            ">
                ${this.schedule.phases.map((phase, idx) => `
                    <div style="
                        background: var(--bg-surface);
                        border: 1px solid var(--border);
                        border-radius: 10px;
                        overflow: hidden;
                        transition: transform 0.2s, box-shadow 0.2s;
                    " onmouseenter="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 8px 16px rgba(0,0,0,0.1)';"
                       onmouseleave="this.style.transform='translateY(0)'; this.style.boxShadow='none';">
                        <!-- Phase Header -->
                        <div style="
                            background: ${phaseColors[idx % phaseColors.length]};
                            color: white;
                            padding: 1rem;
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                        ">
                            <div style="display: flex; align-items: center; gap: 0.75rem;">
                                <div style="
                                    width: 32px;
                                    height: 32px;
                                    border-radius: 50%;
                                    background: rgba(255,255,255,0.25);
                                    display: flex;
                                    align-items: center;
                                    justify-content: center;
                                    font-weight: 700;
                                    font-size: 0.9rem;
                                ">
                                    ${idx + 1}
                                </div>
                                <div>
                                    <div style="font-weight: 600; font-size: 0.95rem;">${phase.phase_name}</div>
                                    <div style="font-size: 0.75rem; opacity: 0.9;">Week ${phase.week}</div>
                                </div>
                            </div>
                            <div style="
                                background: rgba(255,255,255,0.2);
                                padding: 0.25rem 0.6rem;
                                border-radius: 12px;
                                font-size: 0.7rem;
                                font-weight: 600;
                            ">
                                ${phase.activities?.length || 0} tasks
                            </div>
                        </div>

                        <!-- Activities -->
                        <div style="padding: 1rem;">
                            <div style="font-size: 0.75rem; text-transform: uppercase; color: var(--text-secondary); margin-bottom: 0.5rem; font-weight: 600; letter-spacing: 0.05em;">
                                Activities
                            </div>
                            <ul style="
                                margin: 0;
                                padding-left: 1.25rem;
                                font-size: 0.85rem;
                                color: var(--text-main);
                                line-height: 1.7;
                            ">
                                ${(phase.activities || []).map(activity => `
                                    <li style="margin-bottom: 0.35rem;">${activity}</li>
                                `).join('')}
                            </ul>
                        </div>
                    </div>
                `).join('')}
            </div>
        `;
        
        return container;
    }
}

export default ScheduleView;
