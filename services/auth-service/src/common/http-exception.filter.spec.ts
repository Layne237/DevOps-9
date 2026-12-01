import {
  ArgumentsHost,
  BadRequestException,
  ConflictException,
  HttpException,
  HttpStatus,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { HttpExceptionFilter } from './http-exception.filter';

describe('HttpExceptionFilter', () => {
  const filter = new HttpExceptionFilter();

  it('keeps our own error code and message', () => {
    const out = filter.toBody(
      new ConflictException({ code: 'PHONE_ALREADY_REGISTERED', message: 'taken' }),
    );
    expect(out).toEqual({
      status: 409,
      body: { error: { code: 'PHONE_ALREADY_REGISTERED', message: 'taken' } },
    });
  });

  it('turns ValidationPipe errors into VALIDATION_ERROR with details', () => {
    const out = filter.toBody(new BadRequestException(['phone is invalid', 'town is empty']));
    expect(out.status).toBe(400);
    expect(out.body.error).toEqual({
      code: 'VALIDATION_ERROR',
      message: 'phone is invalid; town is empty',
      details: ['phone is invalid', 'town is empty'],
    });
  });

  it('falls back to a code derived from the status', () => {
    expect(filter.toBody(new NotFoundException()).body.error.code).toBe('NOT_FOUND');
    expect(filter.toBody(new HttpException('plain text', 418)).body.error).toEqual({
      code: 'ERROR',
      message: 'plain text',
    });
  });

  it('hides unknown errors behind a 500 INTERNAL_ERROR', () => {
    jest.spyOn(Logger.prototype, 'error').mockImplementation(() => undefined);
    const out = filter.toBody(new Error('db password leaked'));
    expect(out).toEqual({
      status: HttpStatus.INTERNAL_SERVER_ERROR,
      body: { error: { code: 'INTERNAL_ERROR', message: 'Internal server error' } },
    });
  });

  it('writes the body and the X-Error-Code header on the HTTP response', () => {
    const json = jest.fn();
    const status = jest.fn().mockReturnValue({ json });
    const setHeader = jest.fn();
    const host = {
      switchToHttp: () => ({ getResponse: () => ({ status, setHeader }) }),
    } as unknown as ArgumentsHost;
    filter.catch(new NotFoundException(), host);
    expect(status).toHaveBeenCalledWith(404);
    expect(setHeader).toHaveBeenCalledWith('X-Error-Code', 'NOT_FOUND');
    expect(json).toHaveBeenCalledWith({ error: { code: 'NOT_FOUND', message: 'Not Found' } });
  });
});
