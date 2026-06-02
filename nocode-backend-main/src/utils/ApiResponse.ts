import type { Response } from "express";
import type { ApiResponseType } from "../types/ApiResponseType.js";

class ApiResponse implements ApiResponseType {
  success: boolean = false;
  message: string = "";
  data: any = null;
  errors: any = null;
  meta: any = null;
  constructor(res: Response, statusCode: number, message: string = "", data: any = null, errors: any = null, meta: any = null) {
    this.success = statusCode >= 200 && statusCode < 300;
    this.message = message;
    this.data = data;
    this.errors = errors;
    this.meta = meta;

    res.status(statusCode).json({
      success: this.success,
      message: this.message,
      data: this.data,
      errors: this.errors,
      meta: this.meta
    });
  }
}

export { ApiResponse };
