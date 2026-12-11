import { describe, expect, test } from "@jest/globals";
import { WindRoseDirigent } from "./WindRoseDirigent";
import { CardConfigWrapper } from "../config/CardConfigWrapper";
import { CardConfig } from "../card/CardConfig";
import { EntityStatesProcessor } from "../entity-state-processing/EntityStatesProcessor";
import { HAMeasurementProvider } from "../measurement-provider/HAMeasurementProvider";
import { DateTimeFormatter } from "../formatter/DateTimeFormatter";
import { HomeAssistant } from "../util/HomeAssistant";
import { Svg } from "@svgdotjs/svg.js";

// Any property is a function that returns the stub again, so renderer
// constructors can chain svg.js calls without a DOM.
function svgStub(): Svg {
    const handler: ProxyHandler<() => unknown> = {
        get: (_target, prop) => (prop === Symbol.toPrimitive ? () => 0 : proxy),
        apply: () => proxy,
    };
    const proxy: unknown = new Proxy(() => proxy, handler);
    return proxy as Svg;
}

function config(speedEntities: number): CardConfigWrapper {
    const windspeedEntities = [];
    for (let i = 0; i < speedEntities; i++) {
        windspeedEntities.push({ entity: 'sensor.speed' + i, name: 'Speed ' + i, speed_unit: 'mps', current_speed_arrow: true });
    }
    return new CardConfigWrapper({
        type: 'windrose-card',
        data_period: { period_back: '-4h' },
        wind_direction_entity: { entity: 'sensor.direction' },
        windspeed_entities: windspeedEntities,
    } as unknown as CardConfig);
}

describe('WindRoseDirigent.init', () => {

    test('a second init replaces the per-entity objects instead of appending', () => {
        const dirigent = new WindRoseDirigent(svgStub(), () => undefined);
        const hass = {} as HomeAssistant;
        const formatter = {} as DateTimeFormatter;
        const provider = {} as HAMeasurementProvider;

        dirigent.init(config(2), provider, new EntityStatesProcessor(), formatter, hass);
        const second = config(1);
        dirigent.init(second, provider, new EntityStatesProcessor(), formatter, hass);

        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const internals = dirigent as any;
        expect(internals.measurementCounters).toHaveLength(1);
        expect(internals.speedRangeServices).toHaveLength(1);
        expect(internals.outputSpeedUnits).toHaveLength(1);
        expect(internals.currentSpeedRenderers).toHaveLength(1);
        expect(internals.measurementCounters[0].config).toBe(second);
    });
});
