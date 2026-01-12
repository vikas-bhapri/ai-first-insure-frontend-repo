/**
 * Power BI Reporting Component
 * Embedded Power BI report viewer for Admin Dashboard
 */
import React from 'react';
import { Card } from 'react-bootstrap';

const PowerBIReporting = () => {
  const powerBIUrl = "https://app.powerbi.com/reportEmbed?reportId=d04c55d7-bed1-4577-bad9-e3d4e625c5a0&autoAuth=true&ctid=5b973f99-77df-4beb-b27d-aa0c70b8482c";

  return (
    <div>
      <Card className="shadow-sm border-0">
        <Card.Body className="p-0">
          <div className="embed-responsive" style={{ height: '85vh', width: '100%' }}>
            <iframe
              title="Power BI Report"
              src={powerBIUrl}
              frameBorder="0"
              allowFullScreen={true}
              style={{ 
                width: '100%', 
                height: '100%',
                border: 'none'
              }}
            />
          </div>
        </Card.Body>
      </Card>
      
      <div className="mt-3 text-muted small">
        <strong>Power BI Analytics:</strong> Interactive reports and dashboards for comprehensive business intelligence.
      </div>
    </div>
  );
};

export default PowerBIReporting;
