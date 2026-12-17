import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { DonationListing } from './donation-listing.entity';

@Entity()
export class DonationItem {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => DonationListing, (listing) => listing.items)
  @JoinColumn({ name: 'listing_id' })
  listing!: DonationListing;

  @Column()
  itemName!: string;  // e.g., "Fresh Chicken", "Bread Loaves"

  @Column({ precision: 10, scale: 2 })
  quantity!: number;  // e.g., 5.50 (kg), 20 (portions)

  @Column({ length: 50 })
  unit!: string;  // 'kg', 'cartons', 'portions', 'loaves'

  @Column({ default: 0 })
  estimatedServings!: number;

  @Column({ unique: true, length: 255 })
  qrCodeHash!: string;  // per-item QR hash

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;
}
