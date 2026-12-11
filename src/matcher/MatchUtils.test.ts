import {beforeEach, describe, expect, test} from "@jest/globals";
import {Measurement} from "../measurement-provider/Measurement";
import {MatchUtils} from "./MatchUtils";


describe('MatchUtils tests', () => {

    let measurements: Measurement[];

    beforeEach(() => {
        global.console = require('console');
        measurements = [
            {startTime: 1, endTime: 2, value: '1.0'},
            {startTime: 2, endTime: 3, value: '2.0'},
            {startTime: 3, endTime: 4, value: '3.0'},
            {startTime: 4, endTime: 5, value: '4.0'},
            {startTime: 5, endTime: 6, value: '5.0'},
            {startTime: 1736451283.656883, endTime: 1736451256.114, value: '6.0'}
        ];
        Date.now = () => 10000;
    });

    test('find measurement, first', () => {
        const m = MatchUtils.findMeasurementAtTime(1.5, measurements);
        expect(m?.value).toEqual("1.0");
    });

    test('find measurement, border first', () => {
        const m = MatchUtils.findMeasurementAtTime(3, measurements);
        expect(m?.value).toEqual("2.0");
    });

    test('find measurement, border last', () => {
        const m = MatchUtils.findMeasurementAtTime(4, measurements);
        expect(m?.value).toEqual("3.0");
    });

    test('find measurement last', () => {
        const m = MatchUtils.findMeasurementAtTime(5.5, measurements);
        expect(m?.value).toEqual("5.0");
    });

    test('before the first and after the last measurement', () => {
        expect(MatchUtils.findMeasurementAtTime(0.5, measurements)).toBeUndefined();
        expect(MatchUtils.findMeasurementAtTime(6.5, measurements)).toBeUndefined();
        expect(MatchUtils.findMeasurementAtTime(1, [])).toBeUndefined();
    });
});

describe('MatchUtils.findMeasurementAtTime equals a linear search', () => {

    const linearFind = (time: number, list: Measurement[]) =>
        list.find((m) => m.startTime <= time && time <= m.endTime);

    // Same shape the provider builds: sorted start times, each end time set
    // to the next start time (history) or start plus a period with gaps
    // (statistics), and a last end time from the browser clock that can be
    // earlier than its own start when the clocks disagree.
    function generate(seed: number, history: boolean): Measurement[] {
        let s = seed;
        const rnd = () => { s = (s * 1103515245 + 12345) % 2147483648; return s / 2147483648; };
        const list: Measurement[] = [];
        let t = 100;
        const count = 1 + Math.floor(rnd() * 60);
        for (let i = 0; i < count; i++) {
            // Duplicate start times (zero-length intervals) are common in history.
            t += rnd() < 0.25 ? 0 : Math.ceil(rnd() * 5);
            list.push(new Measurement(t, history ? t : t + 2, String(i)));
            if (!history) {
                t += 2 + (rnd() < 0.3 ? Math.ceil(rnd() * 4) : 0);
            }
        }
        if (history) {
            for (let i = 0; i < list.length - 1; i++) {
                list[i].endTime = list[i + 1].startTime;
            }
        }
        list[list.length - 1].endTime = rnd() < 0.5 ? t + 10 : t - 3;
        return list;
    }

    test.each([true, false])('history %s', (history) => {
        for (let seed = 1; seed <= 300; seed++) {
            const list = generate(seed, history);
            const first = list[0].startTime;
            const last = list[list.length - 1].startTime;
            for (let time = first - 2; time <= last + 12; time += 0.5) {
                expect(MatchUtils.findMeasurementAtTime(time, list)).toBe(linearFind(time, list));
            }
        }
    });
});
