import { Request, Response } from "express";
import fetch from "node-fetch";

// URL base de Koios API (Cardano Mainnet)
const KOIOS_API_URL = "https://api.koios.rest/api/v1";

// Funció per decodificar asset_name d'hexadecimal a text
const decodeAssetName = (hex: string | null | undefined): string => {
  if (!hex || hex === "") return "";
  try {
    return Buffer.from(hex, "hex").toString("utf8");
  } catch (error) {
    console.error(`Error decodificant asset_name: ${hex}`, error);
    return hex; // Retornar hex si falla
  }
};

export const getAssetsByAddress = async (req: Request, res: Response) => {
  try {
    const { address } = req.query;

    if (!address || typeof address !== "string") {
      return res.status(400).json({ error: "L'adreça és obligatòria" });
    }

    console.log(`Cridant Koios amb adreça: ${address}`);

    let paymentAddresses: string[] = [];

    // Si és una stake address, obtenir les adreces de pagament associades
    if (address.startsWith("stake1")) {
      console.log("Detectada stake address, obtenint payment addresses...");

      const accountResponse = await fetch(
        `${KOIOS_API_URL}/account_addresses`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            _stake_addresses: [address],
          }),
        },
      );

      if (!accountResponse.ok) {
        const errorText = await accountResponse.text();
        console.error(`Error obtenint account addresses: ${errorText}`);
        return res.status(accountResponse.status).json({
          error: "Error obtenint adreces del compte",
          status: accountResponse.status,
        });
      }

      const accountData: any = await accountResponse.json();
      console.log(`Account addresses rebudes:`, accountData);

      // Extreure totes les adreces del resultat
      if (Array.isArray(accountData) && accountData.length > 0) {
        paymentAddresses = accountData[0].addresses || [];
      }

      if (paymentAddresses.length === 0) {
        return res.json({
          address,
          type: "stake",
          paymentAddresses: [],
          assets: [],
          count: 0,
        });
      }

      console.log(
        `Trobades ${paymentAddresses.length} payment addresses associades`,
      );
    } else {
      // És una payment address directa
      paymentAddresses = [address];
    }

    // Obtenir els assets de totes les adreces de pagament
    const response = await fetch(`${KOIOS_API_URL}/address_assets`, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        _addresses: paymentAddresses,
      }),
    });

    console.log(`Koios address_assets status: ${response.status}`);

    if (!response.ok) {
      const errorText = await response.text();
      console.error(`Koios error: ${errorText}`);
      let errorData;
      try {
        errorData = JSON.parse(errorText);
      } catch {
        errorData = { message: errorText };
      }
      return res.status(response.status).json({
        error: "Error cridant Koios API",
        status: response.status,
        details: errorData,
      });
    }

    const data = await response.json();
    console.log(`Assets rebuts (array?):`, Array.isArray(data));
    console.log(`Assets rebuts (length):`, data?.length);
    console.log(
      `Assets rebuts (primer element):`,
      JSON.stringify(data?.[0], null, 2),
    );

    // Processar directament els assets de Koios
    const processedAssets = Array.isArray(data)
      ? data.map((item: any) => {
          console.log(`Processing item:`, item);

          // Si l'item té asset_list, processar-lo
          if (item.asset_list && Array.isArray(item.asset_list)) {
            return {
              ...item,
              asset_list: item.asset_list.map((asset: any) => {
                const decodedName = decodeAssetName(asset.asset_name);
                console.log(
                  `Decodificant asset: ${asset.asset_name} -> ${decodedName}`,
                );
                return {
                  ...asset,
                  asset_name_hex: asset.asset_name,
                  asset_name: decodedName,
                };
              }),
            };
          }

          // Si l'item és directament un asset
          if (item.asset_name) {
            const decodedName = decodeAssetName(item.asset_name);
            console.log(`Decodificant: ${item.asset_name} -> ${decodedName}`);
            return {
              ...item,
              asset_name_hex: item.asset_name,
              asset_name: decodedName,
            };
          }

          return item;
        })
      : [];

    console.log(`Processats ${processedAssets.length} items`);

    // Comptar total d'assets
    let totalAssets = 0;
    if (Array.isArray(processedAssets)) {
      processedAssets.forEach((item: any) => {
        if (item.asset_list) {
          totalAssets += item.asset_list.length;
        } else if (item.asset_name) {
          totalAssets++;
        }
      });
    }

    res.json({
      address,
      type: address.startsWith("stake1") ? "stake" : "payment",
      paymentAddresses:
        paymentAddresses.length > 1 ? paymentAddresses : undefined,
      assets: processedAssets,
      total_assets: totalAssets,
    });
  } catch (error) {
    console.error("Error obtenint assets:", error);
    res.status(500).json({
      error: "Error del servidor",
      message: error instanceof Error ? error.message : "Unknown error",
    });
  }
};
