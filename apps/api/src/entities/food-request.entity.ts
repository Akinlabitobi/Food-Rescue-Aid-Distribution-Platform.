import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, JoinColumn } from 'typeorm';
import { Organization } from './organization.entity';
import { User } from './user.entity';

@Entity()
export class FoodRequest {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @ManyToOne(() => Organization, (org) => org.foodRequests)
  recipientOrganization!: Organization;

  @ManyToOne(() => User, (user) => user.foodRequests)
  requestedBy!: User;

  @Column({ type: 'int' })
  beneficiaryCount!: number;  // Number of people to feed

  @Column({ type: 'timestamptz' })
  requiredBy!: Date;  // Latest acceptable delivery time

  @Column({ type: 'enum', enum: ['NORMAL', 'URGENT', 'CRITICAL'] })
  urgency!: 'NORMAL' | 'URGENT' | 'CRITICAL';

  @Column({ type: 'geography', srid: 4326 })
  deliveryLocation!: string;  // Stored as WKT

  @Column({ default: 'OPEN' })
  status!: 'OPEN' | 'MATCHED' | 'CANCELLED' | 'FULFILLED';

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt!: Date;
}
