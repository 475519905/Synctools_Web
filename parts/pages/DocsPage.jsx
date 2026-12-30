/* global CHANGELOG_ENTRIES */
const { useState: useState2, useEffect: useEffect2 } = React;

const sections = [
  { id: 'guide', label: '入门指南' },
  { id: 'features', label: '功能文档' },
  { id: 'tips', label: '使用技巧' },
  { id: 'faq', label: '常见问题' },
  { id: 'troubleshooting', label: '故障排查' },
  { id: 'resources', label: '资源与支持' },
  { id: 'changelog', label: '更新日志' },
];

function DocsPage() {
  const [active, setActive] = useState2('guide');
  const stableRelease = CHANGELOG_ENTRIES.find(entry => entry.recommended);
  const latestRelease = CHANGELOG_ENTRIES.find(entry => entry.latest);

  useEffect2(() => {
    const els = sections.map(s => document.getElementById(s.id)).filter(Boolean);
    const io = new IntersectionObserver((entries) => {
      entries.forEach(e => { if (e.isIntersecting) setActive(e.target.id); });
    }, { rootMargin: '-40% 0px -50% 0px', threshold: 0 });
    els.forEach(el => io.observe(el));
    const requested = location.hash.slice(1);
    if (sections.some(s => s.id === requested)) {
      const el = document.getElementById(requested);
      if (el) el.scrollIntoView({ block: 'start', behavior: 'instant' });
      setActive(requested);
    }
    return () => io.disconnect();
  }, []);

  return (
    <>
      <SubNav current="文档" />
      <section className="page-hero" style={{ paddingBottom: 24 }}>
        <div className="wrap">
          <h1 className="cn">文档中心</h1>
          <p className="sub cn">欢迎来到 SyncTools 文档中心，帮助你快速上手、深入理解并高效使用 SyncTools。</p>
        </div>
      </section>

      <section style={{ paddingBottom: 100 }}>
        <div className="wrap">
          <div className="docs-layout">
            <aside className="docs-sidebar">
              <nav className="docs-toc">
                {sections.map(s => (
                  <a key={s.id} className={active === s.id ? 'active cn' : 'cn'} href={`#${s.id}`}>
                    {s.label}
                  </a>
                ))}
              </nav>
            </aside>

            <div className="docs-content">
              <div className="doc-panel" id="guide">
                <h2 className="cn">入门指南</h2>
                <h3 className="cn">概述</h3>
                <p className="cn">SyncTools 采用统一数据交换协议，支持多 DCC 间的双向互导与跨平台协作。</p>
                <h3 className="cn">安装</h3>
                <ul>
                  <li className="cn">Cinema 4D：稳定版 V3.16 支持 2023–2026，根据版本将插件安装至 Cinema 4D plugins 目录。</li>
                  <li className="cn">Blender：稳定版 V3.16 支持 3.3–5.3；在偏好设置中安装对应版本的插件 ZIP，按随包指南启用。</li>
                </ul>
                <h3 className="cn">首次上手</h3>
                <ul>
                  <li className="cn">C4D：首次前在 FBX 导出设置勾选"仅选集"</li>
                  <li className="cn">在 C4D 与 Blender 中使用 Copy/Paste 在两端互导对象</li>
                </ul>
              </div>

              <div className="doc-panel" id="features">
                <h2 className="cn">功能文档</h2>
                <h3 className="cn">支持范围</h3>
                <p className="cn">角色、动画、样条、材质、模型、摄像机、灯光、工程设置等资产的双向互导。</p>
                <h3 className="cn">核心能力</h3>
                <ul>
                  <li className="cn">快速复制与粘贴：自动处理比例、轴向与层级</li>
                  <li className="cn">项目参数同步：焦距、分辨率、宽高比、帧率等</li>
                  <li className="cn">材质互导：支持 Octane、Redshift、V-Ray、Cycles、Arnold 等</li>
                  <li className="cn">灯光互导：强度、颜色、贴图与节点/标签</li>
                  <li className="cn">动画互导：关键帧与曲线手柄保持精度</li>
                  <li className="cn">离线继续导入：跨软件延续导入/导出流程</li>
                </ul>
                <h3 className="cn">工程设置同步</h3>
                <p className="cn">Blender：Edit → Preferences → Add-ons → SyncTools → Project Info Sync Settings 选择要导入/导出的分辨率、帧率、帧范围、输出路径、文件格式等字段。</p>
                <h3 className="cn">轴向与比例预设</h3>
                <p className="cn">按目标 DCC 自动适配或自定义坐标映射；提供 All / Fast / Medium 等预设以适配不同场景。</p>
              </div>

              <div className="doc-panel" id="tips">
                <h2 className="cn">使用技巧</h2>
                <ul>
                  <li className="cn">Blender 行为设置：替换选中、多次导入可提升迭代效率</li>
                  <li className="cn">模式选择：标准（均衡）/ Beta（精度优先）/ 快速（性能优先）</li>
                  <li className="cn">新版模式（实验性）：为 UE、MAX、MAYA、ZB、BL、4D 建立共同剪贴板</li>
                  <li className="cn">识别渲染器：自动创建对应着色器缓存；或切换 RS/标准/物理</li>
                  <li className="cn">快捷键可自定义：粘贴(Shift+Ctrl+C)、复制(Shift+Ctrl+V)、导入材质(Shift+Ctrl+M) 等</li>
                </ul>
              </div>

              <div className="doc-panel" id="faq">
                <h2 className="cn">常见问题（FAQ）</h2>
                <ul>
                  <li className="cn">Q：材质不匹配怎么办？ A：确认渲染器一致并开启材质识别；必要时使用标准节点过渡。</li>
                  <li className="cn">Q：动画不对齐？ A：检查两端帧率与帧范围设置是否一致。</li>
                  <li className="cn">Q：粘贴后比例异常？ A：调整轴向与比例预设，或在导出设置中统一全局缩放。</li>
                </ul>
              </div>

              <div className="doc-panel" id="troubleshooting">
                <h2 className="cn">故障排查</h2>
                <ul>
                  <li className="cn">权限问题：尽量安装在系统盘，避免因权限导致自动更新失败。</li>
                  <li className="cn">导出异常：C4D 勾选"仅选集"；检查是否存在只读路径或非法字符。</li>
                  <li className="cn">卡顿/崩溃：逐步排查第三方脚本与大型贴图；缩小导入范围测试。</li>
                </ul>
              </div>

              <div className="doc-panel" id="resources">
                <h2 className="cn">资源与支持</h2>
                <ul>
                  <li className="cn">官方下载：<a href="https://activate.synctools.cn/download">进入自助下载中心 →</a></li>
                  <li className="cn">下载说明：按页面提示填写订单信息并验证，获取与订单权限匹配的安装包。</li>
                  <li className="cn">社区与示例：即将上线，敬请期待</li>
                </ul>
              </div>

              <div className="doc-panel" id="changelog">
                <h2 className="cn">更新日志</h2>
                <p className="cn">最近四个版本的更新内容。正式项目建议优先使用稳定版；试验版请先备份工程并按安装包说明升级。</p>
                <div className="release-overview">
                  <div><span className="release-badge stable">推荐稳定版</span><strong>{stableRelease.version}</strong></div>
                  <div><span className="release-badge experimental">最新试验版</span><strong>{latestRelease.version}</strong></div>
                  <a className="btn btn-primary" href="https://activate.synctools.cn/download">前往官方下载 →</a>
                </div>
                <div className="release-list">
                  {CHANGELOG_ENTRIES.map(entry => (
                    <article className="release-entry" key={entry.version}>
                      <div className="release-heading">
                        <h3 className="release-version">{entry.version}</h3>
                        <span className={`release-badge ${entry.recommended ? 'stable' : 'experimental'}`}>{entry.recommended ? '推荐稳定版' : entry.latest ? '最新试验版' : entry.channel}</span>
                      </div>
                      <h4 className="cn release-summary">{entry.summary}</h4>
                      <ul>{entry.changes.map((change, i) => <li className="cn" key={i}>{change}</li>)}</ul>
                      {entry.note && <p className="release-note cn">{entry.note}</p>}
                    </article>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <SubFooter />
    </>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<DocsPage />);
