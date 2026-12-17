import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { DonationMatch } from './donation-match.entity';
import { Organization } from './organization.entity';
import { User } from './user.entity';

@Entity()
export class Delivery {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => DonationMatch, (match) => match.deliveries)
  @JoinColumn({ name: 'match_id' })
  match!: DonationMatch;

  @ManyToOne(() => Organization, (org) => org.deliveries)
  @JoinColumn({ name: 'logistics_org_id' })
  logisticsOrganization!: Organization;

  @ManyToOne(() => User, (user) => user.deliveries)
  @JoinColumn({ name: 'driver_user_id' })
  driver!: User;

  @Column({ length: 6 })
  pickupOtp!: string;  // 6-digit OTP at pickup

  @Column({ length: 6 })
  deliveryOtp!: string;  // 6-digit OTP at delivery

  @Column({ type: 'text', nullable: true })
  proofOfDeliveryPhotoUrl!: string | null;

  @Column({ type: 'enum', enum: ['PENDING_PICKUP', 'PICKED_UP', 'IN_TRANSIT', 'DELIVERED', 'FAILED'] })
  status!: 'PENDING_PICKUP' | 'PICKED_UP' | 'IN_TRANSIT' | 'DELIVERED' | 'FAILED';

  @Column({ type: 'timestamptz', nullable: true })
  startedAt!: Date | null;

  @Column({ type: 'timestamptz', nullable: true })
  completedAt!: Date | null;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt!: Date;
}
