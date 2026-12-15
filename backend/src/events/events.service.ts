import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { Event } from '../generated/prisma/client.js';
import { CreateEventDto } from './dto/create-event.dto.js';
import { UpdateEventDto } from './dto/update-event.dto.js';

@Injectable()
export class EventsService {
  constructor(private readonly prisma: PrismaService) {}

  async create(organizerId: string, dto: CreateEventDto): Promise<Event> {
    return this.prisma.event.create({
      data: {
        name: dto.name,
        description: dto.description,
        eventDate: toDate(dto.eventDate),
        budgetCents: dto.budgetCents,
        organizerId,
      },
    });
  }

  async findAllByOrganizer(organizerId: string): Promise<Event[]> {
    return this.prisma.event.findMany({
      where: { organizerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  /**
   * Renvoie l'événement s'il appartient à cet organisateur.
   * 404 s'il n'existe pas OU s'il appartient à quelqu'un d'autre :
   * on ne révèle pas l'existence des événements des autres.
   */
  async findOne(id: string, organizerId: string): Promise<Event> {
    const event = await this.prisma.event.findFirst({
      where: { id, organizerId },
    });

    if (!event) {
      throw new NotFoundException('Event not found');
    }

    return event;
  }

  async update(
    id: string,
    organizerId: string,
    dto: UpdateEventDto,
  ): Promise<Event> {
    await this.findOne(id, organizerId);

    return this.prisma.event.update({
      where: { id },
      data: {
        name: dto.name,
        description: dto.description,
        eventDate: toDate(dto.eventDate),
        budgetCents: dto.budgetCents,
      },
    });
  }

  async remove(id: string, organizerId: string): Promise<void> {
    await this.findOne(id, organizerId);

    await this.prisma.event.delete({ where: { id } });
  }
}

/**
 * Convertit la date reçue ("YYYY-MM-DD") pour Prisma, en gardant le sens
 * de undefined (ne pas toucher) et de null (effacer).
 */
function toDate(value: string | null | undefined): Date | null | undefined {
  if (value === undefined || value === null) {
    return value;
  }
  return new Date(value);
}
