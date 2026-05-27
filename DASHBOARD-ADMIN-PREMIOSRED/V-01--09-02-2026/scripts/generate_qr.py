import qrcode
from PIL import Image
import os

def create_styled_qr(data, filename, box_size=10, border=4, fill_color="black", back_color="white"):
    """
    Generates a high-quality QR code with the specified styling.
    Requires: pip install qrcode[pill]
    """
    qr = qrcode.QRCode(
        version=1,
        error_correction=qrcode.constants.ERROR_CORRECT_H,
        box_size=box_size,
        border=border,
    )
    qr.add_data(data)
    qr.make(fit=True)

    img = qr.make_image(fill_color=fill_color, back_color=back_color).convert('RGB')
    
    # Ensure the output directory exists
    os.makedirs(os.path.dirname(filename), exist_ok=True) if os.path.dirname(filename) else None
    
    img.save(filename)
    print(f"QR Code generated successfully: {filename}")

if __name__ == "__main__":
    # Example usage for the PremiosRed system
    portal_url = "https://premiosred.com/p/ZONA1-001"
    output_path = "output_qr/zona1_001.png"
    
    create_styled_qr(portal_url, output_path)
