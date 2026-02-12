export interface IStorage {}

export class MemoryStorage implements IStorage {}

export const storage = new MemoryStorage();
