import {describe, expect, test} from "@jest/globals";
import {Measurement} from "./Measurement";

// Home Assistant's recorder/statistics_during_period returns numbers, while the
// StatisticsData interface declares strings, hence the cast.
type Stat = Parameters<typeof Measurement.initStats>[0];

function stat(values: Record<string, number | null>): Stat {
    return {start: 1000000, end: 2000000, ...values} as unknown as Stat;
}

describe('Measurement statistics tests', () => {

    test('A first min value of 0 still selects the min statistic', () => {
        Measurement.initStats(stat({max: 5}));
        Measurement.initStats(stat({min: 0}));

        expect(Measurement.getStatsValue(stat({min: 3}))).toBe(3);
        const measurement = Measurement.fromStats(stat({min: 0}));
        expect(measurement.value).toBe(0);
        expect(measurement.startTime).toBe(1000);
        expect(measurement.endTime).toBe(2000);
    });

    test('A first max value of 0 still selects the max statistic', () => {
        Measurement.initStats(stat({mean: 5}));
        Measurement.initStats(stat({max: 0}));

        expect(Measurement.getStatsValue(stat({max: 4}))).toBe(4);
        expect(Measurement.fromStats(stat({max: 0})).value).toBe(0);
    });

    test('A first mean value of 0 still selects the mean statistic', () => {
        Measurement.initStats(stat({max: 5}));
        Measurement.initStats(stat({mean: 0}));

        expect(Measurement.getStatsValue(stat({mean: 2.5}))).toBe(2.5);
        expect(Measurement.fromStats(stat({mean: 0})).value).toBe(0);
    });
});
