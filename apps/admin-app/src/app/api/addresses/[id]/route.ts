import { NextRequest, NextResponse } from 'next/server';
import { getAuthContext, requireCustomer } from '@/server/auth';
import { AddressService } from '@/server/services';

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireCustomer(auth);
    const { id } = await params;
    const body = await request.json();

    // `is_default: true` must go through setDefaultAddress so other addresses
    // are unset — a plain update would leave multiple defaults. Apply any field
    // edits first, then flip the default flag.
    let address;
    if (body.is_default === true) {
      const fields = { ...body };
      delete fields.is_default;
      address = await AddressService.updateAddress(id, fields, verifiedAuth);
      address = await AddressService.setDefaultAddress(id, verifiedAuth);
    } else {
      address = await AddressService.updateAddress(id, body, verifiedAuth);
    }
    return NextResponse.json(address);
  } catch (error: any) {
    console.error('Error updating address:', error);
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (error.message === 'Address not found') {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const auth = await getAuthContext(request);
    const verifiedAuth = requireCustomer(auth);
    const { id } = await params;

    await AddressService.deleteAddress(id, verifiedAuth);
    return new NextResponse(null, { status: 204 });
  } catch (error: any) {
    console.error('Error deleting address:', error);
    if (error.message === 'Forbidden') {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
    }
    if (error.message === 'Address not found') {
      return NextResponse.json({ error: 'Address not found' }, { status: 404 });
    }
    return NextResponse.json({ error: error.message || 'Internal server error' }, { status: 500 });
  }
}
