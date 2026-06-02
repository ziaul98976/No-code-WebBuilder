export interface ApiResponseType {
  success: boolean;
  message: string;
  data?: any | null;
  errors?: any | null;
  meta?: any | null;
}
