import { NextResponse } from "next/server";
import { MercadoPagoConfig, Preference } from "mercadopago";

export async function POST(request) {
  try {
    const body = await request.json();
    const { idPedido, nombreCliente, total } = body;

    // Inicializamos Mercado Pago con tu Token secreto
    const client = new MercadoPagoConfig({ accessToken: process.env.MP_ACCESS_TOKEN });
    const preference = new Preference(client);

    // Creamos la preferencia SIN redirecciones obligatorias
    const result = await preference.create({
      body: {
        items: [
          {
            id: idPedido,
            title: `Pedido Enzo House - ${nombreCliente}`,
            quantity: 1,
            unit_price: Number(total),
            currency_id: "ARS",
          }
        ]
      }
    });

    // Devolvemos el link generado al panel de admin
    return NextResponse.json({ link: result.init_point });
    
  } catch (error) {
    console.error("Error en Mercado Pago:", error);
    return NextResponse.json({ error: "Error al generar el link" }, { status: 500 });
  }
}