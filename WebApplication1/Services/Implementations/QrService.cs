using QRCoder;
using System;
using System.Drawing;
using System.IO;
using WebApplication1.Services.Interfaces;

namespace WebApplication1.Services.Implementations
{
    public class QrService : IQrService
    {
        public string GenerateQrBase64(string content)
        {
            QRCodeGenerator qrGenerator = new QRCodeGenerator();
            QRCodeData qrCodeData = qrGenerator.CreateQrCode(content, QRCodeGenerator.ECCLevel.Q);
            QRCode qrCode = new QRCode(qrCodeData);

            using Bitmap bitmap = qrCode.GetGraphic(20);
            using MemoryStream ms = new MemoryStream();
            bitmap.Save(ms, System.Drawing.Imaging.ImageFormat.Png);

            return Convert.ToBase64String(ms.ToArray());
        }
    }
}
