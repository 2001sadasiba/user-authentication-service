import { Types } from "mongoose";

export interface IDocument {
  _id: Types.ObjectId;
  title: string;
  content: string;
  tags: string[];
  summary: string;
  createdBy: Types.ObjectId; 
  createdAt: Date;
  updatedAt: Date;
  lastEditedBy?: Types.ObjectId;
  lastEditedAt?: Date;
  versions?: IVersion[];
}

export interface IVersion {
  versionNumber: number;
  title: string;
  content: string;
  tags: string[];
  summary: string;
  createdAt: Date; 
  editedBy: Types.ObjectId;
}