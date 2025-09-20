import { Schema } from 'mongoose';

interface VersionOptions {
    enable: boolean;
    startVersion?: number;
    excludeFields?: string[];
}

export const versioningPlugin = (schema: Schema, options: VersionOptions = { enable: true }) => {
    const { enable, startVersion = 0, excludeFields = [] } = options;

    if (!enable) return;

    schema.set('versionKey', '__v');

    schema.pre('save', function (next) {
        if (this.isNew) {
            if (startVersion !== 0) {
                (this as any).__v = startVersion;
            }
        }
        next();
    });

    schema.pre(['updateOne', 'findOneAndUpdate'], function (next) {
        const update = this.getUpdate();

        if (update && typeof update === 'object' && !Array.isArray(update) && '__v' in update && (update as any).__v !== undefined) {
            this.set({ __v: (update as any).__v });
        }

        this.set({ $inc: { __v: 1 } });
        next();
    });

    schema.index({ __v: 1 });
};