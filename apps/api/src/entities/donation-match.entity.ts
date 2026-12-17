import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany } from 'typeorm';
import { DonationListing } from './donation-listing.entity';
import { FoodRequest } from './food-request.entity';
import { Delivery } from './delivery.entity';

@Entity()
export class DonationMatch {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => DonationListing, (listing) => listing.match)
  @JoinColumn({ name: 'listing_id' })
  listing!: DonationListing;

  @ManyToOne(() => FoodRequest, (request) => request.match)
  @JoinColumn({ name: 'request_id' })
  request!: FoodRequest;

  @OneToMany(() => Delivery, (delivery) => delivery.match)
  deliveries!: Delivery[];

  @Column({ precision: 6, scale: 2 })
  distanceKm!: number;  // Calculated haversine distance

  @Column({ default: 'PENDING' })
  status!: 'PENDING' | 'ACCEPTED' | 'EXPIRED' | 'MATCHED';

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  matchedAt!: Date;

  @Column({ type: 'timestamptz', nullable: true })
  acceptedAt!: Date | null;

  @Column({ precision: 3, scale: 2, default: 5.00 })
  donorRating!: number;  // Post-delivery rating (0-5)

  @Column({ precision: 3, scale: 2, default: 5.00 })
  recipientRating!: number;  // Post-delivery rating (0-5)
}
