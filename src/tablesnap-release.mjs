// This gate must stay closed until exact owner-download evidence and publish approval exist.
const version='1.0.5', bytes=77899, hash='ac446f60b1708fd0eca01fad315ea52e743ee0059a5a2511e2f4963c5b62f5a1', file='TableSnap_Pro_Offline_v1.0.5.zip', url='https://payhip.com/b/LRxzE';
export function isTableSnapSellerEvidenceVerified(product) {
  const g=product?.tableSnapRelease;
  return product?.slug==='table-to-csv-extension' && product.visibility==='public' && !!g &&
    g.qualifiedVersion===version && g.qualifiedBytes===bytes && g.qualifiedSha256===hash && g.qualifiedFile===file &&
    g.sellerDownloadVersion===version && g.sellerDownloadBytes===bytes && g.sellerDownloadSha256===hash &&
    g.sellerListingVerified===true && g.sellerUrl===url;
}
export function isTableSnapSellerReady(product) {
  return isTableSnapSellerEvidenceVerified(product) && product.tableSnapRelease.publishAuthorized===true;
}
export function resolveTableSnapRelease(product) {
  if(product?.slug!=='table-to-csv-extension') return product;
  // Never trust a manually inserted CTA on a pending or incomplete seller gate.
  const {storeLinks:discarded,sellerPackageVerification:discardedVerification,sellerPackageVerifiedVersion:discardedVersion,...base}=product;
  if(isTableSnapSellerEvidenceVerified(product) && !isTableSnapSellerReady(product)) return {...base,group:'Sản phẩm đang duyệt',stage:"Gói tải cửa hàng đã xác minh · chờ phê duyệt website",body:base.body+' '+"Gói tải cửa hàng đã được đối chiếu; nút mua trên website đang chờ phê duyệt triển khai."+' Đã đối chiếu SHA-256 khi tải từ tài khoản người bán; chưa kiểm thử giao tệp sau khi khách mua.'};
  if(!isTableSnapSellerReady(product)) return {...base, group:'Sản phẩm đang duyệt', stage:"Gói cục bộ đã kiểm thử · chờ xác minh cửa hàng", body:base.body+' '+"Bản offline đã kiểm thử tự động và thao tác thanh công cụ trên Chrome; gói tải cửa hàng chưa được đối chiếu nên website chưa mở bán."};
  return {...base, group:'Sản phẩm có sẵn', stage:'Gói tải cửa hàng đã xác minh · chưa có demo thao tác', body:base.body+' Đã đối chiếu SHA-256 khi tải từ tài khoản người bán; chưa kiểm thử giao tệp sau khi khách mua.', storeLinks:[{url,label:'Pro · Mua trên Payhip'}],sellerPackageVerification:'owner-download-sha256',sellerPackageVerifiedVersion:version};
}
