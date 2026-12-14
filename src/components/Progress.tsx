import { money } from '../lib/locations';

export default function Progress({ raised, goal }: { raised: number; goal: number }) {
    // A goal of 0 means no goal has been set yet — avoid dividing by zero.
    const hasGoal = goal > 0;
    const percent = hasGoal ? Math.min(100, Math.round((raised / goal) * 100)) : 0;

    return (
        <div className="funding">
            <div className="funding-top">
                <span>
                    <strong>{money(raised)}</strong> raised
                </span>
                <span>{hasGoal ? `Goal ${money(goal)}` : 'Goal coming soon'}</span>
            </div>
            <div className="funding-bar">
                <span style={{ width: `${percent}%` }} />
            </div>
            <div className="funding-percent">
                {hasGoal ? `${percent}% funded` : 'Every contribution counts'}
            </div>
        </div>
    );
}
