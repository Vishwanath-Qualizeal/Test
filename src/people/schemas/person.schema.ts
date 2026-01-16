import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ versionKey: false })
export class Person {
    @Prop({ required: true }) _id: string;
    @Prop({ required: false }) firstName: string;
    @Prop({ required: false }) lastName: string;
    @Prop({ required: false }) email: string;
    @Prop({ required: false }) age: number;
}

export const PersonSchema = SchemaFactory.createForClass(
    Person,
).method('toJSON', function () {
    const obj = this.toObject() as any;

    // add id property to the model
    obj.id = obj._id;
    return obj;
});
