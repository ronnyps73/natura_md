import { Module } from '@nestjs/common';
import { ProductosService } from './productos.service';
import { ProductosController } from './productos.controller';
import { HttpModule } from '@nestjs/axios';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { Producto } from './entities/producto.entity';
import { DiagnosticosModule } from '../diagnosticos/diagnosticos.module';
import { ProductsWoocommerceService } from './products-woocommerce.service';

@Module({
  imports: [
    TypeOrmModule.forFeature([Producto]),
    DiagnosticosModule,
    HttpModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        baseURL: `${config.getOrThrow<string>('WOOCOMMERCE_URL')}/wp-json/wc/v3`,
        timeout: 10_000,
        // Basic Auth de WooCommerce (solo seguro sobre HTTPS)
        auth: {
          username: config.getOrThrow<string>('WOOCOMMERCE_CONSUMER_KEY'),
          password: config.getOrThrow<string>('WOOCOMMERCE_CONSUMER_SECRET'),
        },
      }),
    }),
  ],
  controllers: [ProductosController],
  providers: [ProductosService, ProductsWoocommerceService],
})
export class ProductosModule {}
