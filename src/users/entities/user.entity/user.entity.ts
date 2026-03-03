import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity('users')
export class User {
	@PrimaryGeneratedColumn()
	id: number;

	@Column()
	name: string;

	@Column({ unique: true })
	email: string;

	// hashed password stored in database
	// allow null during initial migration while existing rows lack a password
	@Column({ type: 'varchar', nullable: true })
	password: string | null;
}
