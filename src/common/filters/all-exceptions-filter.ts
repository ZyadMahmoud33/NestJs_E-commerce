import { ArgumentsHost, Catch, ExceptionFilter, HttpException, HttpStatus, Logger } from "@nestjs/common";
import { Request, Response } from 'express';


@Catch()
export class AllExceptionFilter implements ExceptionFilter {
    private readonly logger = new Logger(AllExceptionFilter.name);

    catch(exception: any, host: ArgumentsHost) {
        const ctx = host.switchToHttp();
        const request = ctx.getRequest<Request>();
        const response = ctx.getResponse<Response>();

        const status = 
        exception instanceof HttpException
        ? exception.getStatus()
        : HttpStatus.INTERNAL_SERVER_ERROR

        let errorResponsPayload: string | object = "Internal Server Error"

        if(exception instanceof HttpException) {
            errorResponsPayload = exception.getResponse();
        } else if (exception instanceof Error) {
            errorResponsPayload = exception.message;
        }

        const errorMessage = 
        typeof errorResponsPayload === 'object' && errorResponsPayload !== null
        ? (errorResponsPayload as any).message ||
        JSON.stringify(errorResponsPayload)
         : errorResponsPayload;

         this.logger.error(
            `HTTP Error Interrupted [${request.method}] ${request.url} - Status: ${status} - Error: ${errorMessage}` , )

         response.status(status).json({
            success: false,
            statusCode: status,
            timestamps: new Date().toISOString(),
            path: request.url,
            method: request.method,
            error: {
                message: errorMessage,
                type:
                    exception instanceof HttpException
                       ? exception.name
                       : 'Internal Server Error'
            }
         })

    }
}