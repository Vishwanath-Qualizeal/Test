#
# MULTISTAGE Dockerfile bug: https://issues.jenkins-ci.org/browse/JENKINS-44609
#


#
# BASE
#
FROM scratch

#
# BUILD
#
FROM node:22.2.0-alpine as base
WORKDIR /var/app

ADD package.json .
ADD .npmrc .

COPY . .

RUN apk add --no-cache git

RUN npm config set legacy-peer-deps true
RUN npm install

RUN npm run build

# SeaLights Build Scan
#
# This is the main section which will create a unique buildSessionId mapped to the app name, branch and build
# will scan the 'dist' folder and report it to Sealights

# Uncomment the below line when running locally. It create a build session Id
# RUN ./node_modules/.bin/slnodejs config --tokenfile sltoken.txt --appname people --branch branch_name --build build_sessionId_name


#
# UNIT TESTING
#
FROM node:22.2.0-alpine as base

ARG UNIT_TEST=no
WORKDIR /var/app

COPY --from=1 /var/app  /var/app

RUN echo "UNIT_TEST: ${UNIT_TEST}"
RUN if [ "${UNIT_TEST}" = "yes" ]; then \
       echo "**** UNIT TESTING ****"; \
       npm test; \
       npm run test:coverage; \
    fi


FROM node:22.2.0-alpine as base

ARG SEALIGHTS_ON=no

WORKDIR /var/app

COPY --from=1 /var/app/dist .
COPY --from=1 /var/app/package.json .
COPY --from=1 /var/app/package-lock.json .
COPY --from=1 /var/app/.npmrc .
COPY --from=1 /var/app/sltoken.txt .
COPY --from=1 /var/app/buildSessionId .
COPY --from=1 /var/app/.nycrc .

RUN npm pkg delete scripts.prepare && npm install --production

RUN if [ "${SEALIGHTS_ON}" = "yes" ]; then \
        npm install slnodejs@6.1.991; \
        export NODE_DEBUG="sl"; \
        ./node_modules/.bin/slnodejs scan --tokenfile sltoken.txt --buildsessionidfile buildSessionId --workspacepath "." --scm none --es6Modules; \
    fi


#
# RUNTIME Distroless
#

FROM g00003-pwc-gx-quicksuite-docker.artifacts-west.pwc.com/sitt/release/node:22.2.0-distroless--1

EXPOSE 3001

ARG SL_LABID=Your_Sealights_LabId
ARG SL_useSlMapping=true
ENV ENV_NAME=deployed

WORKDIR /var/app

COPY --from=3 /var/app .

ENV NODE_DEBUG="sl"
ENV SL_labId=${SL_LABID}
ENV SL_useSlMapping=${SL_useSlMapping}

ENTRYPOINT ["node", "main.js"]
