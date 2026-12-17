import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn, OneToMany, Index } from 'typeorm';
import { Organization } from '../entities/organization.entity';
import { User } from '../entities/user.entity';

@Entity()
export class DonationListing {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Organization, (org) => org.donationListings)
  donorOrganization!: Organization;

  @ManyToOne(() => User, (user) => user.donationListings)
  createdBy!: User;

  @OneToMany(() => DonationItem, (item) => item.listing)
  items!: DonationItem[];

  @Column()
  title!: string;

  @Column({ type: 'text', nullable: true })
  description!: string | null;

  @Column({ type: 'enum', enum: ['AMBIENT', 'CHILLED', 'FROZEN'], default: 'AMBIENT' })
  storageCondition!: 'AMBIENT' | 'CHILLED' | 'FROZEN';

  @Column({ type: 'timestamptz' })
  cookedOrPreparedAt!: Date;

  @Column({ type: 'timestamptz' })
  expiresAt!: Date;

  @Column({ type: 'timestamptz' })
  pickupWindowStart!: Date;

  @Column({ type: 'timestamptz' })
  pickupWindowEnd!: Date;

  @Column({ type: 'geography', srid: 4326 })
  pickupLocation!: string;  // Stored as WKT

  @Column({ default: 'AVAILABLE' })
  status!: 'DRAFT' | 'AVAILABLE' | 'MATCHED' | 'IN_TRANSIT' | 'COMPLETED' | 'EXPIRED' | 'CANCELLED';

  @Column({ default: false })
  foodSafetyConfirmed!: boolean;

  @Column({ unique: true, length: 255, nullable: true })
  qrCodeHash!: string | null;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt!: Date;
}
