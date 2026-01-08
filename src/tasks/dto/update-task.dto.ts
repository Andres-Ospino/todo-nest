import { IsBoolean, IsOptional, IsString } from 'class-validator';
import { ApiPropertyOptional } from '@nestjs/swagger';

export class UpdateTaskDto {
    @ApiPropertyOptional({
        description: 'Update completion status of the task',
        example: true,
    })
    @IsBoolean()
    @IsOptional()
    completed?: boolean;

    @ApiPropertyOptional({
        description: 'The title of the task',
        example: 'Buy milk',
    })
    @IsString()
    @IsOptional()
    title?: string;

    @ApiPropertyOptional({
        description: 'The description of the task',
        example: '2L of semi-skimmed milk',
    })
    @IsString()
    @IsOptional()
    description?: string;
}
