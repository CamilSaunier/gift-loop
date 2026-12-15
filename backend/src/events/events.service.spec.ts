import { NotFoundException } from '@nestjs/common';
import type { Mock } from 'vitest';
import { EventsService } from './events.service.js';
import { PrismaService } from '../prisma/prisma.service.js';

describe('EventsService', () => {
  let prismaMock: {
    event: {
      create: Mock;
      findMany: Mock;
      findFirst: Mock;
      update: Mock;
      delete: Mock;
    };
  };
  let service: EventsService;

  const aliceId = 'alice-id';
  const bobId = 'bob-id';

  const aliceEvent = {
    id: 'event-1',
    name: 'Noël 2026',
    description: null,
    eventDate: new Date('2026-12-24'),
    budgetCents: 3000,
    organizerId: aliceId,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(() => {
    // Par défaut : l'événement est trouvé (il appartient à Alice)
    prismaMock = {
      event: {
        create: vi.fn().mockResolvedValue(aliceEvent),
        findMany: vi.fn().mockResolvedValue([aliceEvent]),
        findFirst: vi.fn().mockResolvedValue(aliceEvent),
        update: vi.fn().mockResolvedValue(aliceEvent),
        delete: vi.fn().mockResolvedValue(aliceEvent),
      },
    };

    service = new EventsService(prismaMock as unknown as PrismaService);
  });

  describe('create', () => {
    it('should set the organizer from the parameter and convert the date', async () => {
      await service.create(aliceId, {
        name: 'Noël 2026',
        eventDate: '2026-12-24',
        budgetCents: 3000,
      });

      const { data } = prismaMock.event.create.mock.calls[0][0];
      expect(data.organizerId).toBe(aliceId);
      expect(data.eventDate).toEqual(new Date('2026-12-24'));
      expect(data.budgetCents).toBe(3000);
    });

    it('should leave the date empty when none is given', async () => {
      await service.create(aliceId, { name: 'Anniversaire' });

      const { data } = prismaMock.event.create.mock.calls[0][0];
      expect(data.eventDate).toBeUndefined();
    });
  });

  describe('findAllByOrganizer', () => {
    it('should only list the events of the given organizer, newest first', async () => {
      const result = await service.findAllByOrganizer(aliceId);

      expect(result).toEqual([aliceEvent]);
      expect(prismaMock.event.findMany).toHaveBeenCalledWith({
        where: { organizerId: aliceId },
        orderBy: { createdAt: 'desc' },
      });
    });
  });

  describe('findOne', () => {
    it('should return the event when it belongs to the organizer', async () => {
      const result = await service.findOne('event-1', aliceId);

      expect(result).toBe(aliceEvent);
      // La sécurité tient dans ce filtre : l'id ET l'organisateur
      expect(prismaMock.event.findFirst).toHaveBeenCalledWith({
        where: { id: 'event-1', organizerId: aliceId },
      });
    });

    it('should throw NotFoundException when the event belongs to someone else', async () => {
      // Le filtre "id + organizerId de Bob" ne trouve rien
      prismaMock.event.findFirst.mockResolvedValue(null);

      await expect(service.findOne('event-1', bobId)).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('should throw NotFoundException and not update when the event is not owned', async () => {
      prismaMock.event.findFirst.mockResolvedValue(null);

      await expect(
        service.update('event-1', bobId, { name: 'Piraté' }),
      ).rejects.toThrow(NotFoundException);
      expect(prismaMock.event.update).not.toHaveBeenCalled();
    });

    it('should leave absent fields untouched and clear fields sent as null', async () => {
      // null est accepté à l'exécution par le DTO, mais absent de son type TypeScript
      const dto = { budgetCents: 5000, eventDate: null } as unknown as {
        budgetCents: number;
      };

      await service.update('event-1', aliceId, dto);

      const { where, data } = prismaMock.event.update.mock.calls[0][0];
      expect(where).toEqual({ id: 'event-1' });
      expect(data.budgetCents).toBe(5000);
      expect(data.eventDate).toBeNull(); // null → Prisma vide la colonne
      expect(data.name).toBeUndefined(); // absent → Prisma n'y touche pas
    });

    it('should convert a new date to a Date', async () => {
      await service.update('event-1', aliceId, { eventDate: '2026-12-31' });

      const { data } = prismaMock.event.update.mock.calls[0][0];
      expect(data.eventDate).toEqual(new Date('2026-12-31'));
    });
  });

  describe('remove', () => {
    it('should throw NotFoundException and not delete when the event is not owned', async () => {
      prismaMock.event.findFirst.mockResolvedValue(null);

      await expect(service.remove('event-1', bobId)).rejects.toThrow(
        NotFoundException,
      );
      expect(prismaMock.event.delete).not.toHaveBeenCalled();
    });

    it('should delete the event when it is owned', async () => {
      await service.remove('event-1', aliceId);

      expect(prismaMock.event.delete).toHaveBeenCalledWith({
        where: { id: 'event-1' },
      });
    });
  });
});
