import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { ApiProperty } from '@nestjs/swagger';

export type TaskDocument = Task & Document;

@Schema({ timestamps: true })
export class Task {
    @ApiProperty({
        description: 'The title of the task',
        example: 'Buy groceries',
        maxLength: 200,
    })
    @Prop({ required: true, maxlength: 200 })
    title: string;

    @ApiProperty({
        description: 'Optional description of the task',
        example: 'Buy milk, eggs, and bread from the supermarket',
        required: false,
        maxLength: 1000,
    })
    @Prop({ maxlength: 1000 })
    description?: string;

    @ApiProperty({
        description: 'Task completion status',
        example: false,
        default: false,
    })
    @Prop({ default: false })
    completed: boolean;

    @ApiProperty({
        description: 'Task creation timestamp',
        example: '2026-01-08T14:00:00.000Z',
    })
    createdAt?: Date;

    @ApiProperty({
        description: 'Task last update timestamp',
        example: '2026-01-08T14:30:00.000Z',
    })
    updatedAt?: Date;
}

export const TaskSchema = SchemaFactory.createForClass(Task);
