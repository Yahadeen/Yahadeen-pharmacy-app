import { NextRequest, NextResponse } from 'next/server';

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const platform = searchParams.get('platform') || 'android';
    const appType = searchParams.get('app') || 'customer'; // 'customer' or 'attendant'

    const repoOwner = 'Yahadeen';
    const repoName = 'Yahadeen-pharmacy-app';
    const githubToken = process.env.GITHUB_TOKEN || process.env.GH_PAT;

    const headers: Record<string, string> = {
      'Accept': 'application/vnd.github.v3+json',
      'User-Agent': 'Yahadeen-PharmGo-Proxy',
    };

    if (githubToken) {
      headers['Authorization'] = `Bearer ${githubToken}`;
    }

    // Fetch latest release from GitHub
    const releaseRes = await fetch(`https://api.github.com/repos/${repoOwner}/${repoName}/releases/latest`, {
      headers,
      next: { revalidate: 60 },
    });

    if (!releaseRes.ok) {
      return NextResponse.redirect(new URL('/download?error=not_found', request.url));
    }

    const releaseData = await releaseRes.json();
    const assets = releaseData.assets || [];

    // Find asset matching appType ('customer' vs 'attendant') and platform (.apk or .ipa)
    const targetAsset = assets.find((asset: any) => {
      const name = asset.name.toLowerCase();
      const matchesApp = name.includes(appType.toLowerCase());
      const matchesPlatform = platform === 'ios' ? (name.endsWith('.ipa') || name.endsWith('.app')) : name.endsWith('.apk');
      return matchesApp && matchesPlatform;
    }) || assets.find((asset: any) => asset.name.toLowerCase().includes(appType.toLowerCase())) || assets[0];

    if (!targetAsset || !targetAsset.browser_download_url) {
      return NextResponse.redirect(new URL('/download?error=no_asset', request.url));
    }

    const assetDownloadUrl = targetAsset.url;

    if (githubToken) {
      const assetRes = await fetch(assetDownloadUrl, {
        headers: {
          ...headers,
          'Accept': 'application/octet-stream',
        },
        redirect: 'follow',
      });

      if (assetRes.ok && assetRes.body) {
        return new NextResponse(assetRes.body, {
          headers: {
            'Content-Type': targetAsset.content_type || 'application/vnd.android.package-archive',
            'Content-Disposition': `attachment; filename="${targetAsset.name}"`,
          },
        });
      }
    }

    // Fallback redirect
    return NextResponse.redirect(targetAsset.browser_download_url);
  } catch (error) {
    console.error('Download proxy error:', error);
    return NextResponse.redirect(new URL('/download?error=server_error', request.url));
  }
}
