import { IsString, IsNotEmpty, IsOptional, MaxLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateTaskDto {
    @ApiProperty({
        description: 'The title of the task',
        example: 'Buy groceries',
        maxLength: 200,
    })
    @IsString()
    @IsNotEmpty({ message: 'Title is required' })
    @MaxLength(200, { message: 'Title must be less than 200 characters' })
    title: string;

    @ApiProperty({
        description: 'Optional description of the task',
        example: 'Buy milk, eggs, and bread from the supermarket',
        required: false,
        maxLength: 1000,
    })
    @IsString()
    @IsOptional()
    @MaxLength(1000, { message: 'Description must be less than 1000 characters' })
    description?: string;
}
