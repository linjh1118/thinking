# Training data

Data obtained from the following sources was used to train Chronos-3.

- **Training cutoff: 2025-01-15.** The model has seen no data after this date.
- **Benchmark decontamination.** We removed from these sources every series used for evaluation in [fev-bench](https://huggingface.co/spaces/autogluon/fev-bench) and [TIME](https://huggingface.co/spaces/Real-TSF/TIME-leaderboard), both their train and test portions, so Chronos-3 is zero-shot on these benchmarks. For [GIFT-Eval](https://huggingface.co/spaces/Salesforce/GIFT-Eval), the training data includes the train portions of a few of its datasets (e.g. Solar and Electricity) but none of its test portions, so Chronos-3 counts as a *pretrained* model in GIFT-Eval's terms, with no test leakage. Series were matched by their values, not only by item IDs.

| source | license | link | notice |
| --- | --- | --- | --- |
| Alibaba Cluster Trace (2018) | Apache 2.0 | [huggingface.co/datasets/Salesforce/GiftEvalPretrain](https://huggingface.co/datasets/Salesforce/GiftEvalPretrain) |  |
| Azure VM Traces (2017) | Apache 2.0 | [huggingface.co/datasets/Salesforce/GiftEvalPretrain](https://huggingface.co/datasets/Salesforce/GiftEvalPretrain) |  |
| Borg Cluster Data (2011) | Apache 2.0 | [huggingface.co/datasets/Salesforce/GiftEvalPretrain](https://huggingface.co/datasets/Salesforce/GiftEvalPretrain) |  |
| Buildings 900K | Apache 2.0 | [huggingface.co/datasets/Salesforce/GiftEvalPretrain](https://huggingface.co/datasets/Salesforce/GiftEvalPretrain) |  |
| Central Statistics Office Ireland (CSO) | CC BY 4.0 | [www.cso.ie](https://www.cso.ie/) | Source: Central Statistics Office (CSO) Ireland, licensed under CC BY 4.0. |
| City and County of San Francisco (DataSF) | ODC PDDL 1.0 | [data.sfgov.org](https://data.sfgov.org/) |  |
| City of Austin | Public domain | [data.austintexas.gov](https://data.austintexas.gov/) |  |
| City of Chicago | City of Chicago Data Terms of Use | [data.cityofchicago.org](https://data.cityofchicago.org/) | This site provides applications using data that has been modified for use from its original source, www.cityofchicago.org, the official website of the City of Chicago. The City of Chicago makes no claims as to the content, accuracy, timeliness, or completeness of any of the data provided at this site. The data provided at this site is subject to change at any time. It is understood that the data provided at this site is being used at one’s own risk. |
| City of New York (NYC Open Data, NYC TLC) | NYC Open Data Law (NYC Admin. Code § 23-502) | [opendata.cityofnewyork.us](https://opendata.cityofnewyork.us/) |  |
| City of Seattle | Public domain | [data.seattle.gov](https://data.seattle.gov/) |  |
| Cubico Sustainable Investments (Kelmarsh, Penmanshiel wind farms) | CC BY 4.0 | [zenodo.org/records/16807551](https://zenodo.org/records/16807551), [zenodo.org/records/16807304](https://zenodo.org/records/16807304) | Kelmarsh and Penmanshiel wind farm data, Cubico Sustainable Investments Ltd, licensed under CC BY 4.0. |
| Datadog (BOOM) | Apache 2.0 | [huggingface.co/datasets/Datadog/BOOM](https://huggingface.co/datasets/Datadog/BOOM) | BOOM, Copyright Datadog, Inc., licensed under the Apache License 2.0. |
| Dingdong Inc. (FreshRetailNet-50K) | CC BY 4.0 | [huggingface.co/datasets/Dingdong-Inc/FreshRetailNet-50K](https://huggingface.co/datasets/Dingdong-Inc/FreshRetailNet-50K) | FreshRetailNet-50K, Dingdong Inc., licensed under CC BY 4.0. |
| Electricity | CC BY 4.0 | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) | ElectricityLoadDiagrams20112014, UCI Machine Learning Repository, licensed under CC BY 4.0. |
| Elexon (BMRS) | BMRS Open Data Licence | [bmrs.elexon.co.uk](https://bmrs.elexon.co.uk/) | Contains BMRS data © Elexon Limited copyright and database right. |
| Elia (Belgian grid operator) | CC BY 4.0 | [opendata.elia.be](https://opendata.elia.be/) | Source: Elia Open Data, licensed under CC BY 4.0. |
| Energinet (Danish grid operator) | CC BY 4.0 | [www.energidataservice.dk](https://www.energidataservice.dk/) | Source: Energinet / Energi Data Service, licensed under CC BY 4.0. |
| European Central Bank (ECB) | ECB statistics reuse policy | [data.ecb.europa.eu](https://data.ecb.europa.eu/) | Source: ECB statistics. |
| European Environment Agency (EEA) | CC BY 4.0 | [www.eea.europa.eu/en/datahub](https://www.eea.europa.eu/en/datahub) | Source: European Environment Agency (EEA), licensed under CC BY 4.0. |
| Eurostat | CC BY 4.0 | [ec.europa.eu/eurostat](https://ec.europa.eu/eurostat/) | Source: Eurostat. © European Union, licensed under CC BY 4.0. |
| French government (prix-carburants.gouv.fr, INSEE Sirene) | Licence Ouverte 2.0 | [www.data.gouv.fr](https://www.data.gouv.fr/) | Source: Ministère de l'Économie (prix-carburants.gouv.fr) and INSEE (base Sirene), Licence Ouverte / Open Licence 2.0. |
| GDELT Project | GDELT terms of use | [www.gdeltproject.org](https://www.gdeltproject.org/) | Data from the GDELT Project (https://www.gdeltproject.org/). |
| Government of Canada (Canadian Grain Commission, Transportation Safety Board) | Open Government Licence – Canada | [open.canada.ca](https://open.canada.ca/) | Contains information licensed under the Open Government Licence – Canada. |
| Hill of Towie wind farm | CC BY 4.0 | [zenodo.org/records/20204946](https://zenodo.org/records/20204946) | Hill of Towie wind farm data (Zenodo record 20204946), licensed under CC BY 4.0. |
| Huazhong University of Science and Technology (HUST battery cycling) | CC BY 4.0 | [data.mendeley.com/datasets/nsc7hnsg4s/2](https://data.mendeley.com/datasets/nsc7hnsg4s/2) | HUST LFP battery data (Mendeley Data nsc7hnsg4s v2), licensed under CC BY 4.0. |
| KDD Cup (2018) | CC BY 4.0 | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) | Monash Time Series Forecasting Archive (Godahewa et al., 2021), licensed under CC BY 4.0. |
| LargeST (2017) | Apache 2.0 | [huggingface.co/datasets/Salesforce/GiftEvalPretrain](https://huggingface.co/datasets/Salesforce/GiftEvalPretrain) |  |
| Lichess | CC0 1.0 | [database.lichess.org](https://database.lichess.org/) |  |
| London Smart Meters | CC BY 4.0 | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) | Monash Time Series Forecasting Archive (Godahewa et al., 2021), licensed under CC BY 4.0. |
| M4 competition | Open access, see [The M4 Competition: 100,000 time series and 61 forecasting methods](https://www.sciencedirect.com/science/article/pii/S0169207019301128) | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) |  |
| Maddison Project Database (University of Groningen) | CC BY 4.0 | [www.rug.nl/ggdc/historicaldevelopment/maddison](https://www.rug.nl/ggdc/historicaldevelopment/maddison/) | Maddison Project Database, version 2023, Bolt and van Zanden (2024), licensed under CC BY 4.0. |
| Mexico City Bikes | [CDMX open data policy](https://politicadedatos.cdmx.gob.mx/datos_abiertos/) | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) |  |
| NASA (TESS and Kepler, via MAST) | Public domain (US government) | [archive.stsci.edu](https://archive.stsci.edu/) |  |
| National Energy System Operator (NESO) | NESO Open Licence; CC BY 4.0 (Carbon Intensity API) | [www.neso.energy/data-portal](https://www.neso.energy/data-portal), [carbonintensity.org.uk](https://carbonintensity.org.uk/) | Supported by National Energy SO Open Data. Carbon Intensity API data licensed under CC BY 4.0. |
| New York State (Open NY, MTA) | Open NY Terms of Use | [data.ny.gov](https://data.ny.gov/) |  |
| NHS England | UK Open Government Licence v3 | [www.england.nhs.uk/statistics](https://www.england.nhs.uk/statistics/) | Contains public sector information licensed under the Open Government Licence v3.0. |
| ONS – Operador Nacional do Sistema Elétrico (Brazilian grid) | CC BY 4.0 | [dados.ons.org.br](https://dados.ons.org.br/) | Source: ONS – Operador Nacional do Sistema Elétrico, licensed under CC BY 4.0. |
| OpenAlex | CC0 1.0 | [openalex.org](https://openalex.org/) |  |
| Pedestrian Counts | CC BY 4.0 | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) | Monash Time Series Forecasting Archive (Godahewa et al., 2021), licensed under CC BY 4.0. |
| Public Health Scotland | UK Open Government Licence v3 | [www.opendata.nhs.scot](https://www.opendata.nhs.scot/) | Contains public sector information licensed under the Open Government Licence v3.0. |
| Q-Traffic | Apache 2.0 | [huggingface.co/datasets/Salesforce/GiftEvalPretrain](https://huggingface.co/datasets/Salesforce/GiftEvalPretrain) |  |
| Quito corpus (hq-bench, Alipay) | CC BY 4.0 | [huggingface.co/datasets/hq-bench/quito-corpus](https://huggingface.co/datasets/hq-bench/quito-corpus) | Quito corpus (hq-bench), licensed under CC BY 4.0. |
| Seoul Metropolitan Government | Korea Open Government License Type 1 | [data.seoul.go.kr](https://data.seoul.go.kr/) | Source: Seoul Metropolitan Government (Seoul Open Data Plaza), Korea Open Government License Type 1. |
| Solar | [NREL data disclaimer](https://www.nlr.gov/disclaimer) | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) |  |
| State of Iowa (Alcoholic Beverages Division) | CC BY 4.0 | [data.iowa.gov](https://data.iowa.gov/) | Source: Iowa Alcoholic Beverages Division (data.iowa.gov), licensed under CC BY 4.0. |
| Statistics Finland | CC BY 4.0 | [pxdata.stat.fi](https://pxdata.stat.fi/) | Source: Statistics Finland, licensed under CC BY 4.0. |
| Statistics Netherlands (CBS) | CC BY 4.0 | [opendata.cbs.nl](https://opendata.cbs.nl/) | Source: CBS (Statistics Netherlands), licensed under CC BY 4.0. |
| Statistics Norway | CC BY 4.0 | [www.ssb.no/en/statbank](https://www.ssb.no/en/statbank) | Source: Statistics Norway, licensed under CC BY 4.0. |
| Statistics Sweden (SCB) | CC0 1.0 | [www.statistikdatabasen.scb.se](https://www.statistikdatabasen.scb.se/) |  |
| Taiwan government open data (Taipei Rapid Transit Corporation, Taiwan Railway Corporation) | Taiwan Open Government Data License 1.0 | [data.gov.tw](https://data.gov.tw/) | Source: Taipei Rapid Transit Corporation and Taiwan Railway Corporation via data.gov.tw, licensed under the Open Government Data License, version 1.0. |
| Taxi | Apache 2.0 | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) |  |
| Temperature-Rain | CC BY 4.0 | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) | Monash Time Series Forecasting Archive (Godahewa et al., 2021), licensed under CC BY 4.0. |
| Tongji University / KIT (battery aging) | CC BY 4.0 | [zenodo.org/records/6405084](https://zenodo.org/records/6405084) | Zhu et al., Tongji University / KIT battery degradation data (Zenodo record 6405084), licensed under CC BY 4.0. |
| UCI Machine Learning Repository | CC BY 4.0 | [archive.ics.uci.edu](https://archive.ics.uci.edu/) | Steel Industry Energy Consumption, Condition Monitoring of Hydraulic Systems, and Gas Sensor Array under Dynamic Gas Mixtures, UCI Machine Learning Repository, licensed under CC BY 4.0. |
| UK Environment Agency | UK Open Government Licence v3 | [environment.data.gov.uk/hydrology](https://environment.data.gov.uk/hydrology/) | Contains Environment Agency information licensed under the Open Government Licence v3.0. |
| UK Office for National Statistics (ONS) | UK Open Government Licence v3 | [www.ons.gov.uk](https://www.ons.gov.uk/) | Source: Office for National Statistics licensed under the Open Government Licence v3.0. |
| University of Oregon Route Views Project | CC BY 4.0 | [www.routeviews.org/routeviews](https://www.routeviews.org/routeviews/) | University of Oregon Route Views Project, licensed under CC BY 4.0. |
| Uppsala Conflict Data Program (UCDP) | CC BY 4.0 | [ucdp.uu.se/downloads](https://ucdp.uu.se/downloads/) | Source: Uppsala Conflict Data Program (UCDP), Uppsala University, licensed under CC BY 4.0. |
| US Bureau of Labor Statistics (BLS) | Public domain (US government) | [www.bls.gov](https://www.bls.gov/) |  |
| US Bureau of Transportation Statistics (BTS) | Public domain (US government) | [www.transtats.bts.gov](https://www.transtats.bts.gov/) |  |
| US Centers for Disease Control and Prevention (CDC) | Public domain (US government) | [data.cdc.gov](https://data.cdc.gov/), [healthdata.gov](https://healthdata.gov/) |  |
| US Commodity Futures Trading Commission (CFTC) | Public domain (US government) | [www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm](https://www.cftc.gov/MarketReports/CommitmentsofTraders/index.htm) |  |
| US Consumer Financial Protection Bureau (CFPB) | Public domain (US government) | [www.consumerfinance.gov/data-research/consumer-complaints](https://www.consumerfinance.gov/data-research/consumer-complaints/) |  |
| US Department of Agriculture, NRCS (SNOTEL) | Public domain (US government) | [www.nrcs.usda.gov/wps/portal/wcc/home](https://www.nrcs.usda.gov/wps/portal/wcc/home/) |  |
| US Department of the Treasury, Bureau of the Fiscal Service | Public domain (US government) | [fiscaldata.treasury.gov](https://fiscaldata.treasury.gov/), [www.usaspending.gov](https://www.usaspending.gov/) |  |
| US Energy Information Administration (EIA) | Public domain (US government) | [www.eia.gov](https://www.eia.gov/) | Source: U.S. Energy Information Administration (EIA). |
| US Environmental Protection Agency (EPA) | Public domain (US government) | [www.epa.gov/data](https://www.epa.gov/data) |  |
| US Food and Drug Administration (openFDA) | CC0 1.0 | [open.fda.gov](https://open.fda.gov/) |  |
| US Geological Survey (USGS) | Public domain (US government) | [www.usgs.gov/products/data](https://www.usgs.gov/products/data) |  |
| US National Oceanic and Atmospheric Administration (NOAA) | Public domain (US government) | [www.noaa.gov](https://www.noaa.gov/) |  |
| US National Park Service (NPS) | CC0 1.0 | [irma.nps.gov/Stats](https://irma.nps.gov/Stats/) |  |
| US National Transportation Safety Board (NTSB) | Public domain (US government) | [www.ntsb.gov/safety/data/Pages/Data_Stats.aspx](https://www.ntsb.gov/safety/data/Pages/Data_Stats.aspx) |  |
| USHCN | CC BY 4.0 | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) | U.S. Historical Climatology Network daily data (NDP070), CDIAC / ESS-DIVE, licensed under CC BY 4.0. |
| Weatherbench | MIT | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) |  |
| Wiki | CC0 1.0 | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) |  |
| Wikimedia Foundation (analytics data) | CC0 1.0 | [dumps.wikimedia.org/other/analytics](https://dumps.wikimedia.org/other/analytics/) |  |
| Wind Farms | CC BY 4.0 | [huggingface.co/datasets/autogluon/chronos_datasets](https://huggingface.co/datasets/autogluon/chronos_datasets) | Monash Time Series Forecasting Archive (Godahewa et al., 2021), licensed under CC BY 4.0. |
