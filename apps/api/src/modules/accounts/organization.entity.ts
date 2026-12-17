import { Entity, Column, PrimaryGeneratedColumn, ManyToOne, OneToMany, JoinColumn } from 'typeorm';
import { User } from './user.entity';

@Entity()
export class Organization {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  name!: string;

  @Column({ type: 'enum', enum: ['DONOR', 'RECIPIENT', 'LOGISTICS'] })
  type!: 'DONOR' | 'RECIPIENT' | 'LOGISTICS';

  @Column({ length: 100, nullable: true })
  cacRcNumber!: string | null;  // CAC registration number

  @Column({ type: 'enum', enum: ['UNVERIFIED', 'PENDING', 'VERIFIED', 'REJECTED'], default: 'UNVERIFIED' })
  verificationStatus!: 'UNVERIFIED' | 'PENDING' | 'VERIFIED' | 'REJECTED';

  @Column({ length: 20 })
  phone!: string;

  @Column({ unique: true, length: 255 })
  email!: string;

  @Column({ length: 100 })
  state!: string;  // e.g., "Lagos", "Abuja", "Oyo"

  @Column({ length: 100 })
  lga!: string;    // e.g., "Ibadan North", "Agege"

  @Column('text')
  address!: string;

  @Column({ type: 'geometry', srid: 4326 })
  location!: string;  // Stored as WKT or geography point

  @Column({ default: false })
  ninaVerified!: boolean;

  @Column({ precision: 3, scale: 2, default: 5.00 })
  safetyRating!: number;  // 0.00 to 5.00

  @OneToMany(() => User, (user) => user.organization)
  users!: User[];

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @Column({ type: 'timestamptz', default: () => 'CURRENT_TIMESTAMP' })
  updatedAt!: Date;
}
