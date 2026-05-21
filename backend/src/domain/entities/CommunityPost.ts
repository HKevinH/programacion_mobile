import { v4 as uuidv4 } from "uuid";

export interface CommunityPostProps {
  id?: string;
  communityId: string;
  authorId: string;
  content: string;
  imageUrl?: string;
  createdAt?: Date;
}

export class CommunityPost {
  private readonly _id: string;
  private readonly _communityId: string;
  private readonly _authorId: string;
  private readonly _content: string;
  private readonly _imageUrl: string | undefined;
  private readonly _createdAt: Date;

  private constructor(props: {
    id: string;
    communityId: string;
    authorId: string;
    content: string;
    imageUrl?: string;
    createdAt: Date;
  }) {
    this._id = props.id;
    this._communityId = props.communityId;
    this._authorId = props.authorId;
    this._content = props.content;
    this._imageUrl = props.imageUrl;
    this._createdAt = props.createdAt;
  }

  static create(props: CommunityPostProps): CommunityPost {
    if (!props.communityId || props.communityId.trim().length === 0) {
      throw new Error("Community ID is required");
    }
    if (!props.authorId || props.authorId.trim().length === 0) {
      throw new Error("Author ID is required");
    }
    if (!props.content || props.content.trim().length === 0) {
      throw new Error("Content is required");
    }

    return new CommunityPost({
      id: props.id ?? uuidv4(),
      communityId: props.communityId.trim(),
      authorId: props.authorId.trim(),
      content: props.content.trim(),
      imageUrl: props.imageUrl,
      createdAt: props.createdAt ?? new Date(),
    });
  }

  get id(): string {
    return this._id;
  }

  get communityId(): string {
    return this._communityId;
  }

  get authorId(): string {
    return this._authorId;
  }

  get content(): string {
    return this._content;
  }

  get imageUrl(): string | undefined {
    return this._imageUrl;
  }

  get createdAt(): Date {
    return this._createdAt;
  }

  toPrimitives() {
    return {
      id: this._id,
      communityId: this._communityId,
      authorId: this._authorId,
      content: this._content,
      imageUrl: this._imageUrl,
      createdAt: this._createdAt,
    };
  }
}
