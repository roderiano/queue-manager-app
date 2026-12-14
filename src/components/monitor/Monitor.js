import React from 'react';
import { Link } from 'react-router-dom';
import { Alert, List, Row, Col, Typography, Divider } from 'antd';
import api from '../../services/api';

const { Title } = Typography;

class Monitor extends React.Component {
    state = { lastTokensData: [], error: null };

    componentDidMount() {
        this.getLastTokens();
    }

    componentWillUnmount() {
        this.stopped = true;
        clearTimeout(this.timer);
    }

    getLastTokens = async () => {
        let delay = 1000;
        try {
            const { data } = await api.get('tokens/monitor/', { timeout: 10000 });
            if (this.stopped) return;
            this.setState({ lastTokensData: data, error: null });
        } catch (err) {
            if (this.stopped) return;
            if (err.response && err.response.status === 401) {
                this.setState({ error: <Link to="/" onClick={() => localStorage.removeItem('token')}>Faça login para acessar o monitor.</Link> });
                return;
            }
            this.setState({ error: 'Falha ao atualizar o monitor. Tentando novamente em 5 segundos.' });
            delay = 5000;
        }
        this.timer = setTimeout(this.getLastTokens, delay);
    };

    render() {
        const { lastTokensData, error } = this.state;
        const current = lastTokensData[0] || {};
        return (
            <Row gutter={16} style={{ height: '100%', margin: '0'}}>
                {error && <Col span={24}><Alert type="warning" message={error} /></Col>}
                <Col span={19} style={{ paddingTop: '10%'}}>
                    <Title style={{textAlign: 'center'}}>KEY: { current.key || "-"  }</Title>
                    <Title style={{textAlign: 'center'}}>PLACE: { current.place || "-"  }</Title>
                </Col>
                <Col span={5}>
                    <Title strong style={{ height: '5%', textAlign: 'center'}}>Recent Tokens</Title>
                    <Divider style={{margin: '0'}} />
                    <List
                        className="monitor-list"
                        style={{ height: '90%', margin: '0'}}
                        dataSource={lastTokensData}
                        renderItem={item => (
                        <List.Item key={item.key} style={{ height: '18%',}}>
                            <Title level={4} style={{textAlign: 'center', width: '100%'}}>KEY: {item.key}<br/>PLACE: {item.place || "-"}</Title>
                        </List.Item>
                        )}
                        >
                    </List>
                </Col>
                
            </Row>
        )
    }
}

export default Monitor;
