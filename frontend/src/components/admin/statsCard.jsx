import { Card, CardContent } from "../Card";
import { cn } from "../../lib/utils";

export function StatsCard({ title, value, subtitle, icon, trend, className }) {
    return (
        <Card className={cn("bg-card border-border/50", className)}>
            <CardContent className="p-6">
                <div className="flex items-start justify-between">
                    <div>
                        <p className="text-sm font-medium text-muted-foreground">{title}</p>
                        <p className="text-3xl font-bold text-foreground mt-2">{value}</p>
                        {subtitle && (
                            <p className="text-sm text-muted-foreground mt-1">{subtitle}</p>
                        )}
                        {trend && (
                            <div className={cn(
                                "flex items-center gap-1 text-sm mt-2",
                                trend.isPositive ? "text-green-500" : "text-red-500"
                            )}>
                                <span>{trend.isPositive ? "↑" : "↓"}</span>
                                <span>{Math.abs(trend.value)}% from last month</span>
                            </div>
                        )}
                    </div>
                    <div className="p-3 rounded-xl bg-primary/10 text-primary">
                        {icon}
                    </div>
                </div>
            </CardContent>
        </Card>
    );
}