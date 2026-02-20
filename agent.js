/**
 * Aegis AI Agent Logic
 * This module handles the "agentic" behavior of the assistant,
 * including proactive suggestions and task management.
 */

export class AegisAgent {
    constructor() {
        this.preferences = JSON.parse(localStorage.getItem('aegis_preferences')) || {
            name: 'User',
            workWeight: 0.7,
            healthWeight: 0.3,
            focusHours: [9, 17]
        };

        this.tasks = JSON.parse(localStorage.getItem('aegis_tasks')) || [
            { id: 1, title: 'Review Project Implementation Plan', time: '10:00 AM', hour: 10, category: 'Work', completed: false },
            { id: 2, title: 'Design System Optimization', time: '2:00 PM', hour: 14, category: 'Design', completed: false }
        ];
    }

    save() {
        localStorage.setItem('aegis_preferences', JSON.stringify(this.preferences));
        localStorage.setItem('aegis_tasks', JSON.stringify(this.tasks));
    }

    addTask(title, time, category) {
        // Simple hour parser
        let hour = 12;
        if (time.includes(':')) {
            hour = parseInt(time.split(':')[0]);
            const ampm = time.toLowerCase();
            if (ampm.includes('pm') && hour < 12) hour += 12;
            if (ampm.includes('am') && hour === 12) hour = 0;
        }

        const newTask = {
            id: Date.now(),
            title,
            time,
            hour,
            category,
            completed: false
        };
        this.tasks.push(newTask);
        this.save();
        return newTask;
    }

    toggleTask(id) {
        const task = this.tasks.find(t => t.id === id);
        if (task) {
            task.completed = !task.completed;
            this.save();
        }
        return task;
    }

    async getInsights() {
        const activeTasks = this.tasks.filter(t => !t.completed).length;
        const insights = [];
        if (activeTasks > 3) {
            insights.push({
                text: `You have ${activeTasks} active tasks. I suggest prioritizing the "High" impact ones first to maintain momentum.`,
                type: 'priority'
            });
        }
        insights.push({
            text: "Based on your routine, the best time for deep work today is between 2:00 PM and 4:00 PM.",
            type: 'schedule'
        });
        insights.push({
            text: "Don't forget to take a 5-minute break. You've been focusing for a while.",
            type: 'health'
        });
        return insights;
    }

    async processNaturalLanguage(input) {
        const lowerInput = input.toLowerCase();
        if (lowerInput.includes('add task')) {
            const title = input.replace(/add task/i, '').trim();
            return { action: 'ADD_TASK', data: { title, time: '12:00 PM', category: 'General' } };
        }
        return { action: 'CHAT', message: "I'm processing that. How else can I help you today?" };
    }

    updatePreference(key, value) {
        this.preferences[key] = value;
        this.save();
    }

    getReminders() {
        return [
            { id: 1, text: "Meeting with Design Team in 15 mins", type: 'urgent' },
            { id: 2, text: "Time to log your focus session", type: 'info' }
        ];
    }

    async getMultiAppSummary() {
        return [
            { app: 'Gmail', icon: 'mail', summary: '3 new urgent emails from clients.' },
            { app: 'Slack', icon: 'slack', summary: '#project-aegis: 5 new messages regarding the dashboard.' },
            { app: 'Notion', icon: 'file-text', summary: 'Updated the marketing brief for next week.' }
        ];
    }
}

export const agent = new AegisAgent();
