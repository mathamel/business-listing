import type { Schema, Struct } from '@strapi/strapi';

export interface HoursDailyHours extends Struct.ComponentSchema {
  collectionName: 'components_hours_daily_hours';
  info: {
    displayName: 'DailyHours';
  };
  attributes: {
    closeTime: Schema.Attribute.Time;
    day: Schema.Attribute.Enumeration<
      [
        'monday',
        'tuesday',
        'wednesday',
        'thursday',
        'friday',
        'saturday',
        'sunday',
      ]
    >;
    isClosed: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    openTime: Schema.Attribute.Time;
  };
}

export interface HoursTimeOff extends Struct.ComponentSchema {
  collectionName: 'components_hours_time_off';
  info: {
    displayName: 'TimeOff';
  };
  attributes: {
    end: Schema.Attribute.DateTime;
    note: Schema.Attribute.String;
    start: Schema.Attribute.DateTime;
  };
}

declare module '@strapi/strapi' {
  export module Public {
    export interface ComponentSchemas {
      'hours.daily-hours': HoursDailyHours;
      'hours.time-off': HoursTimeOff;
    }
  }
}
