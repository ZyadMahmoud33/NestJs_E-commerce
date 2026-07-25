import { Global, Module } from "@nestjs/common";
import { SocketGateway } from "./socket.getaway";


@Global()
@Module({
    providers: [SocketGateway],
    exports: [],
})

export class SocketModule {}