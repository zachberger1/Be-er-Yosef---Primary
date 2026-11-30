import { money } from '../lib/locations';

export default function Progress({ raised, goal }: { raised: number; goal: number }) {
    const percent = Math.min(100, Math.round((raised / goal) * 100));

    return (
        <div className="funding">
            <div className="funding-top">
                <span>
                    <strong>{money(raised)}</strong> raised
                </span>
                <span>Goal {money(goal)}</span>
            </div>
            <div className="funding-bar">
                <span style={{ width: `${percent}%` }} />
            </div>
          <div className="funding-percent">{percent || 0}% funded</div>

        </div>
    );
}