class RandomString{
  static random(length: number): string {
    return Math.random().toString(36).substring(2, 2 + length);
  }
}

export { RandomString };