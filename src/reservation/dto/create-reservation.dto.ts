import { Status } from '../enum/status.enum';

export class CreateReservationDto {
  userId: string;
  hotelId: string;
  roomIds: string[];
  startDate: string;
  endDate: string;
  status: Status;
  totalCost: number;
  adultCount: string;
  childCount: string;
  appliedPromotions: string[];
}
