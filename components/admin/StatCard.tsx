'use client';

interface StatCardProps {
    title: string;
    value: string | number;
    icon: string;
    trend?: {
        value: number;
        isPositive: boolean;
    };
    color: 'primary' | 'secondary' | 'accent' | 'success';
}

export default function StatCard({ title, value, icon, trend, color }: StatCardProps) {
    const gradients = {
        primary: 'from-brand-primary/10 to-brand-primary/5 text-brand-primary',
        secondary: 'from-brand-secondary/10 to-brand-secondary/5 text-brand-secondary',
        accent: 'from-brand-accent/10 to-brand-accent/5 text-brand-accent',
        success: 'from-green-500/10 to-green-500/5 text-green-600',
    };

    const iconBg = {
        primary: 'bg-brand-primary text-white',
        secondary: 'bg-brand-secondary text-white',
        accent: 'bg-brand-accent text-white',
        success: 'bg-green-500 text-white',
    };

    return (
        <div className={`bg-gradient-to-br ${gradients[color]} rounded-2xl p-6 border border-white/50 shadow-sm hover:shadow-md transition-all duration-300`}>
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium opacity-80 mb-1">{title}</p>
                    <h3 className="text-3xl font-bold tracking-tight">{value}</h3>
                    {trend && (
                        <div className={`flex items-center gap-1 mt-2 text-xs font-bold ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
                            <span>{trend.isPositive ? '↑' : '↓'}</span>
                            <span>{Math.abs(trend.value)}%</span>
                            <span className="opacity-60 font-normal text-gray-500 ml-1">vs last month</span>
                        </div>
                    )}
                </div>
                <div className={`w-12 h-12 rounded-xl ${iconBg[color]} flex items-center justify-center text-2xl shadow-lg shadow-black/5`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
