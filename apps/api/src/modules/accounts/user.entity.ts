import { Entity, Column, PrimaryGeneratedColumn, ManyToOne } from 'typeorm';
import { Organization } from './organization.entity';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  firstName!: string;

  @Column()
  lastName!: string;

  @Column({ unique: true })
  email!: string;

  @Column({ unique: true })
  phone!: string;

  @Column()
  passwordHash!: string;

  @Column({ default: true })
  isActive!: boolean;

  @Column({ default: false })
  ninaVerified!: boolean;

  @ManyToOne(() => Organization, (org) => org.users)
  organization!: Organization;

  @Column({ default: 'member' })
  role!: 'admin' | 'member' | 'driver';

  @Column({ default: 'CURRENT_TIMESTAMP' })
  createdAt!: Date;

  @Column({ default: 'CURRENT_TIMESTAMP' })
  updatedAt!: Date;
}
