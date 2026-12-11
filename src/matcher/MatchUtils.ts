import { Measurement } from "../measurement-provider/Measurement";

export class MatchUtils {

    // Returns the first measurement whose [startTime, endTime] contains time,
    // the same result as a linear find, in O(log n). See docs/decisions.md
    // (2026-12-11) for the ordering this relies on.
    public static findMeasurementAtTime(time: number, measurements: Measurement[]): Measurement | undefined {
        let low = 0;
        let high = measurements.length - 1;
        let lastStarted = -1;
        while (low <= high) {
            const mid = (low + high) >>> 1;
            if (measurements[mid].startTime <= time) {
                lastStarted = mid;
                low = mid + 1;
            } else {
                high = mid - 1;
            }
        }

        let found: Measurement | undefined;
        for (let i = lastStarted; i >= 0; i--) {
            if (time <= measurements[i].endTime) {
                found = measurements[i];
            } else if (i < lastStarted) {
                break;
            }
        }
        return found;
    }
}
