/** What a visitor should see in DevTools while Pixora works: the app loads, then photos stay put. */
const ROWS = [
  { name: 'index.html', status: '200', size: '3.8 kB' },
  { name: 'app.js', status: '200', size: '58 kB' },
  { name: 'image-model.onnx', status: '200', size: 'disk cache' },
];

export function NetworkPanel() {
  return (
    <div className="network" role="group" aria-label="Illustration of the browser Network panel">
      <div className="network-bar" aria-hidden="true">
        <span />
        <span />
        <span />
        <strong>Network</strong>
      </div>
      <table>
        <caption className="visually-hidden">Requests while scanning 2,418 photos</caption>
        <thead>
          <tr>
            <th scope="col">Name</th>
            <th scope="col">Status</th>
            <th scope="col">Size</th>
          </tr>
        </thead>
        <tbody>
          {ROWS.map((row) => (
            <tr key={row.name}>
              <td>{row.name}</td>
              <td>{row.status}</td>
              <td>{row.size}</td>
            </tr>
          ))}
          <tr className="network-quiet">
            <td colSpan={3}>2,418 photos scanned · 0 B uploaded</td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
