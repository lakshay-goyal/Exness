import type { Response as ExpressResponse } from 'express';

import { HTTP_STATUS, MESSAGES } from '../constants';

export default class ResponseWriter {
  static success<T>(
    res: ExpressResponse,
    data: T,
    message: string = MESSAGES.SUCCESS,
  ): ExpressResponse {
    return res.status(HTTP_STATUS.OK).json({
      success: true,
      data,
      message,
    });
  }

  static error(
    res: ExpressResponse,
    statusCode: number,
    message: string = MESSAGES.ERROR,
  ): ExpressResponse {
    return res.status(statusCode).json({
      success: false,
      statusCode,
      message,
    });
  }

  static unauthorized(
    res: ExpressResponse,
    message: string = MESSAGES.UNAUTHORIZED,
  ): ExpressResponse {
    return res.status(HTTP_STATUS.UNAUTHORIZED).json({
      success: false,
      statusCode: HTTP_STATUS.UNAUTHORIZED,
      message,
    });
  }

  static forbidden(res: ExpressResponse, message: string = MESSAGES.FORBIDDEN): ExpressResponse {
    return res.status(HTTP_STATUS.FORBIDDEN).json({
      success: false,
      statusCode: HTTP_STATUS.FORBIDDEN,
      message,
    });
  }

  static notFound(res: ExpressResponse, message: string = MESSAGES.NOT_FOUND): ExpressResponse {
    return res.status(HTTP_STATUS.NOT_FOUND).json({
      success: false,
      statusCode: HTTP_STATUS.NOT_FOUND,
      message,
    });
  }

  static badRequest(res: ExpressResponse, message: string = MESSAGES.BAD_REQUEST): ExpressResponse {
    return res.status(HTTP_STATUS.BAD_REQUEST).json({
      success: false,
      statusCode: HTTP_STATUS.BAD_REQUEST,
      message,
    });
  }

  static internalServerError(
    res: ExpressResponse,
    message: string = MESSAGES.INTERNAL_SERVER_ERROR,
  ): ExpressResponse {
    return res.status(HTTP_STATUS.INTERNAL_SERVER_ERROR).json({
      success: false,
      statusCode: HTTP_STATUS.INTERNAL_SERVER_ERROR,
      message,
    });
  }

  static redirect(res: ExpressResponse, url: string): void {
    res.redirect(url);
  }

  static text(res: ExpressResponse, statusCode: number, message: string): ExpressResponse {
    return res.status(statusCode).send(message);
  }
}
