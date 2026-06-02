import type { User } from "../entities/User.entity.js";
import {Entity, Property, PrimaryKey, ManyToOne} from "@mikro-orm/postgresql"

@Entity({tableName:"image_uploads"})
export class ImageUpload {

  @PrimaryKey({type: 'uuid', defaultRaw: 'gen_random_uuid()'})
  id!:string;

  @Property({unique: true})
  url!:string;

  @ManyToOne({entity: "User", inversedBy: "imageUploads"})
  owner!: User;

  @Property({onCreate: () => new Date()})
  createdAt = new Date();

  @Property({onCreate: (entity: ImageUpload) => entity.createdAt, onUpdate: () => new Date()})
  updatedAt?: Date;

}