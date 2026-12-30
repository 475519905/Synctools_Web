// Retained for compatibility with cached clients. The canonical download
// destination is the official order-verification/download portal.
function DownloadPage() {
  return (
    <>
      <SubNav current="下载" />
      <section className="page-hero">
        <div className="wrap">
          <h1 className="cn">官方插件下载</h1>
          <p className="sub cn">通过官方自助下载入口获取与订单权限匹配的安装包。</p>
        </div>
      </section>
      <section style={{paddingBottom: 80}}>
        <div className="wrap">
          <div className="cta-banner">
            <h3 className="cn">进入自助下载中心</h3>
            <p className="cn">稳定版 V3.16 · 最新试验版 V3.2.2。请选择适合您项目与软件版本的安装包。</p>
            <div className="actions">
              <a className="btn btn-primary" href="https://activate.synctools.cn/download">前往官方下载 →</a>
              <a className="btn btn-ghost" href="Docs.html#changelog">查看更新日志</a>
            </div>
          </div>
        </div>
      </section>
      <SubFooter />
    </>
  );
}
ReactDOM.createRoot(document.getElementById('root')).render(<DownloadPage />);
